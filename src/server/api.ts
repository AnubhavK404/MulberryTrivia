import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { z } from 'zod';
import { MatchService } from './services/matchService.js';
import { QuestionService } from './services/questionService.js';
import { RealtimeService } from './services/realtimeService.js';
import { StatsService } from './services/statsService.js';
import { rateLimit } from './services/rateLimiter.js';
import { MATCH_CONFIG } from '../shared/constants.js';
import { Difficulty } from '../shared/types.js';
import { MatchState, RealtimeEvent } from '../shared/types.js';
import { EventEmitter } from 'events';

// ─── Local-Dev Simulation Layer ──────────────────────────────────────────────
// These are in-memory structures ONLY for local development. In production,
// Devvit Redis + Realtime replace all of this. Never imported by main.tsx.

const localMatchStore = new Map<string, MatchState>();
const localEventBus = new EventEmitter();
const localEventQueue = new Map<string, RealtimeEvent[]>();
localEventBus.setMaxListeners(100);

class LocalRealtimeService extends RealtimeService {
  constructor() { super(null as any); }

  async sendToMatch(matchId: string, event: RealtimeEvent): Promise<void> {
    const channel = `trivia-${matchId}`;
    const q = localEventQueue.get(channel) ?? [];
    q.push(event);
    // Cap queue to prevent memory leaks
    while (q.length > 20) q.shift();
    localEventQueue.set(channel, q);
    localEventBus.emit(channel, event);
  }

  async sendGlobalStats(event: RealtimeEvent): Promise<void> {
    localEventBus.emit('global-stats', event);
  }
}

const localRealtime = new LocalRealtimeService();
const questionService = new QuestionService();
questionService.fetchExternalQuestions(); // Pre-fetch in background

// ─── Hono App ────────────────────────────────────────────────────────────────

const app = new Hono<{
  Variables: {
    matchService: MatchService | null;
    questionService: QuestionService;
    realtimeService: RealtimeService;
    statsService: StatsService | null;
    userId: string;
    username: string;
    avatar: string | null;
  };
}>();

app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Local-User-ID'],
  credentials: false,
}));

// Request logger
app.use('*', async (c, next) => {
  console.log(`[${new Date().toISOString()}] ${c.req.method} ${c.req.path}`);
  await next();
});

// Context middleware — simulates Devvit context in local dev
app.use('*', async (c, next) => {
  const localId = c.req.header('X-Local-User-ID') || 'local-host';
  const isHost = !localId.startsWith('user_');

  c.set('questionService', questionService);
  c.set('matchService', null); // Signals routes to use localMatchStore
  c.set('realtimeService', localRealtime);
  c.set('statsService', null);
  c.set('userId', localId);
  c.set('username', isHost ? 'HostPlayer' : `Guest-${localId.slice(-4)}`);
  c.set('avatar', null);
  await next();
});

// ─── Helper ──────────────────────────────────────────────────────────────────

const err = (message: string) => ({ error: true, message });

// ─── Schemas ─────────────────────────────────────────────────────────────────

const CreateMatchSchema = z.object({
  difficulty: z.enum(['easy', 'medium', 'hard']),
  isPublic: z.boolean(),
});

const JoinMatchSchema = z.object({ matchId: z.string().min(1) });

const SubmitAnswerSchema = z.object({
  matchId: z.string(),
  questionId: z.string(),
  answerIndex: z.number().int().min(-1).max(3),
});

// ─── Routes ──────────────────────────────────────────────────────────────────

// POST /api/create-match
app.post('/api/create-match', async (c) => {
  const userId = c.get('userId');
  try {
    const body = await c.req.json();
    const parsed = CreateMatchSchema.safeParse(body);
    if (!parsed.success) return c.json(err('Invalid body'), 400);
    const { difficulty, isPublic } = parsed.data;

    const qs = c.get('questionService');
    const initialQuestions: string[] = [];
    for (let i = 0; i < MATCH_CONFIG.MAX_ROUNDS * 2; i++) {
      const q = qs.getRandomQuestion(initialQuestions, difficulty);
      initialQuestions.push(q.id);
    }

    const code = Math.floor(1000 + Math.random() * 9000).toString();
    const now = Date.now();
    const match: MatchState = {
      id: code,
      hostId: userId,
      guestId: null,
      hostUsername: c.get('username'),
      hostAvatar: null,
      guestUsername: null,
      guestAvatar: null,
      status: 'waiting',
      round: 1,
      maxRounds: MATCH_CONFIG.MAX_ROUNDS,
      difficulty,
      currentQuestionId: null,
      usedQuestionIds: initialQuestions,
      roundStartTime: null,
      answeredBy: null,
      isPublic,
      scores: { host: 0, guest: 0 },
      createdAt: now,
      expiresAt: now + 3_600_000,
      timingLogs: {},
    };
    localMatchStore.set(code, match);
    console.log('[LOCAL] Created match:', code);
    return c.json({ data: { match } });
  } catch {
    return c.json(err('Failed to create match'), 500);
  }
});

// POST /api/join-match
app.post('/api/join-match', async (c) => {
  const userId = c.get('userId');
  try {
    const body = await c.req.json();
    const parsed = JoinMatchSchema.safeParse(body);
    if (!parsed.success) return c.json(err('Invalid match code'), 400);
    const { matchId } = parsed.data;

    const match = localMatchStore.get(matchId);
    if (!match) return c.json(err('Match not found. Check the 4-digit code.'), 404);
    if (match.hostId === userId) return c.json(err('You created this match.'), 400);
    if (match.guestId) return c.json(err('Match is full.'), 400);
    if (match.status !== 'waiting') return c.json(err('Match already started.'), 400);

    match.guestId = userId;
    match.guestUsername = c.get('username');
    match.guestAvatar = null;
    match.status = 'countdown';
    localMatchStore.set(matchId, match);

    await c.get('realtimeService').sendToMatch(matchId, { type: 'PLAYER_JOINED', payload: { match } } as any);
    await c.get('realtimeService').sendToMatch(matchId, { type: 'COUNTDOWN_STARTED', payload: { startTime: Date.now() } } as any);

    return c.json({ data: { match } });
  } catch {
    return c.json(err('Failed to join match'), 500);
  }
});

// POST /api/start-round
app.post('/api/start-round', async (c) => {
  const userId = c.get('userId');
  try {
    const { matchId } = await c.req.json();
    const match = localMatchStore.get(matchId);
    if (!match) return c.json(err('Match not found'), 404);
    if (!match.guestId) return c.json(err('Waiting for opponent...'), 400);
    if (match.hostId !== userId) return c.json(err('Only host can start'), 403);
    if (match.status === 'finished') return c.json(err('Match is over'), 400);

    const qs = c.get('questionService');
    let resolvedId = match.usedQuestionIds[match.round - 1];
    if (!resolvedId) {
      const fallback = qs.getRandomQuestion(match.usedQuestionIds, match.difficulty);
      match.usedQuestionIds.push(fallback.id);
      resolvedId = fallback.id;
    }

    match.currentQuestionId = resolvedId;
    match.status = 'playing';
    match.answeredBy = null;
    match.roundStartTime = Date.now();
    localMatchStore.set(matchId, match);

    const question = qs.getQuestionById(resolvedId);
    if (!question) return c.json(err('Question not found'), 500);

    const { correctIndex: _ci, ...safeQuestion } = question;

    await c.get('realtimeService').sendToMatch(matchId, {
      type: 'ROUND_STARTED',
      payload: { question: safeQuestion, round: match.round, match },
    } as any);

    return c.json({ data: { success: true, question: safeQuestion, match } });
  } catch {
    return c.json(err('Failed to start round'), 500);
  }
});

// POST /api/submit-answer
app.post('/api/submit-answer', async (c) => {
  const userId = c.get('userId');
  try {
    const body = await c.req.json();
    const parsed = SubmitAnswerSchema.safeParse(body);
    if (!parsed.success) return c.json(err('Invalid submission'), 400);
    const { matchId, questionId, answerIndex } = parsed.data;

    const match = localMatchStore.get(matchId);
    if (!match) return c.json(err('Match not found'), 404);
    if (match.status !== 'playing') return c.json(err('Round is not active'), 400);
    if (match.answeredBy) return c.json(err('Already answered'), 400);
    if (match.currentQuestionId !== questionId) return c.json(err('Question mismatch'), 400);

    const isHost = match.hostId === userId;
    const isGuest = match.guestId === userId;
    if (!isHost && !isGuest) return c.json(err('Unauthorized'), 403);

    // Record answer
    if (!match.answers) match.answers = {};
    if (!match.answers[match.round]) match.answers[match.round] = {};
    match.answers[match.round][userId] = answerIndex;

    if (!match.timingLogs) match.timingLogs = {};
    if (!match.timingLogs[match.round]) match.timingLogs[match.round] = {};
    const timeTaken = match.roundStartTime ? Date.now() - match.roundStartTime : 0;
    match.timingLogs[match.round][userId] = timeTaken;

    // Determine if both players have answered
    const hostAnswered = match.answers[match.round][match.hostId] !== undefined;
    const guestAnswered = match.answers[match.round][match.guestId!] !== undefined;

    if (!hostAnswered || !guestAnswered) {
      // Still waiting for opponent
      localMatchStore.set(matchId, match);
      await c.get('realtimeService').sendToMatch(matchId, {
        type: 'ANSWER_SUBMITTED',
        payload: { playerId: userId, username: isHost ? match.hostUsername : (match.guestUsername ?? 'Guest') }
      } as any);
      return c.json({ data: { waitingForOpponent: true, match } });
    }

    // BOTH answered! Calculate round winner.
    match.roundStartTime = null;

    const hostAnswer = match.answers[match.round][match.hostId];
    const guestAnswer = match.answers[match.round][match.guestId!];
    const hostCorrect = qs.validateAnswer(questionId, hostAnswer);
    const guestCorrect = qs.validateAnswer(questionId, guestAnswer);
    
    let winnerId: string | 'draw' = 'draw';
    
    if (hostCorrect && guestCorrect) {
      // Both correct -> fastest wins
      const hostTime = match.timingLogs[match.round][match.hostId];
      const guestTime = match.timingLogs[match.round][match.guestId!];
      if (hostTime <= guestTime) winnerId = match.hostId;
      else winnerId = match.guestId!;
    } else if (hostCorrect) {
      winnerId = match.hostId;
    } else if (guestCorrect) {
      winnerId = match.guestId!;
    }

    if (winnerId === match.hostId) match.scores.host += 1;
    else if (winnerId === match.guestId) match.scores.guest += 1;

    const hostWins = match.scores.host >= MATCH_CONFIG.WINS_NEEDED;
    const guestWins = match.scores.guest >= MATCH_CONFIG.WINS_NEEDED;
    const matchFinished = hostWins || guestWins;
    const question = qs.getQuestionById(questionId);

    if (matchFinished) {
      match.status = 'finished';
    } else {
      match.round += 1;
      match.currentQuestionId = null;
    }

    localMatchStore.set(matchId, match);

    await c.get('realtimeService').sendToMatch(matchId, {
      type: 'ROUND_RESULT',
      payload: {
        winnerId,
        correctAnswerIndex: question?.correctIndex ?? 0,
        scores: match.scores,
      },
    } as any);

    if (matchFinished) {
      await c.get('realtimeService').sendToMatch(matchId, {
        type: 'MATCH_FINISHED',
        payload: { winnerId: hostWins ? match.hostId : match.guestId!, finalScores: match.scores },
      } as any);
    }

    return c.json({ data: { isCorrect: qs.validateAnswer(questionId, answerIndex), matchFinished, match } });
  } catch {
    return c.json(err('Failed to submit answer'), 500);
  }
});

// GET /api/list-matches
app.get('/api/list-matches', (c) => {
  const matches = Array.from(localMatchStore.values())
    .filter((m) => m.isPublic && m.status === 'waiting')
    .map((m) => ({ id: m.id, hostUsername: m.hostUsername, difficulty: m.difficulty, status: m.status }));
  return c.json({ data: { matches } });
});

// GET /api/stats
app.get('/api/stats', (c) => {
  return c.json({ data: { onlineCount: localMatchStore.size, playingCount: 0, waitingCount: 0 } });
});

// GET /api/match/:id
app.get('/api/match/:id', (c) => {
  const match = localMatchStore.get(c.req.param('id'));
  if (!match) return c.json(err('Match not found'), 404);
  return c.json({ data: { match } });
});

// ── Local Long-Polling for Realtime Simulation ──────────────────────────────
// Only used in local dev. In production, Devvit's realtime handles this.
app.get('/api/realtime/poll', async (c) => {
  const channel = c.req.query('channel');
  if (!channel) return c.json({ error: 'channel required' }, 400);

  // 1. Drain any queued events
  const queue = localEventQueue.get(channel);
  if (queue && queue.length > 0) {
    const events = [...queue];
    localEventQueue.set(channel, []);
    return c.json({ events });
  }

  // 2. Wait for next event (long-poll — 5 second timeout)
  const event = await new Promise<RealtimeEvent | null>((resolve) => {
    const handler = (e: RealtimeEvent) => {
      localEventBus.off(channel, handler);
      clearTimeout(timer);
      resolve(e);
    };
    const timer = setTimeout(() => {
      localEventBus.off(channel, handler);
      resolve(null);
    }, 5000);
    localEventBus.on(channel, handler);
  });

  return c.json({ events: event ? [event] : [] });
});

// Health check
app.get('/health', (c) => c.json({ status: 'ok', env: 'local-dev', uptime: process.uptime() }));

export default app;
