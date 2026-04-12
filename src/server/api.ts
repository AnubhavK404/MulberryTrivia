import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { z } from 'zod';
import { MatchService } from './services/matchService.js';
import { QuestionService } from './services/questionService.js';
import { RealtimeService } from './services/realtimeService.js';
import { StatsService } from './services/statsService.js';
import { rateLimit } from './services/rateLimiter.js';
import { resolveRound } from './services/resolveRound.js';
import { MATCH_CONFIG } from '../shared/constants.js';
import { Difficulty } from '../shared/types.js';
import { MatchState, RealtimeEvent } from '../shared/types.js';
import { EventEmitter } from 'events';

import { UpstashRedisAdapter } from './adapters/upstashAdapter.js';

const localMatchStore = new Map<string, MatchState>();
const localEventBus = new EventEmitter();
const localEventQueue = new Map<string, Map<string, RealtimeEvent[]>>();

// Detection for Vercel / Production Redis
const useRedis = !!process.env.UPSTASH_REDIS_REST_URL;
const redisAdapter = useRedis ? new UpstashRedisAdapter() : null;
const prodMatchService = redisAdapter ? new MatchService(redisAdapter as any) : null;

class LocalRealtimeService extends RealtimeService {
  constructor() { super(null as any); }

  async sendToMatch(matchId: string, event: RealtimeEvent): Promise<void> {
    if (useRedis && redisAdapter) {
      // For Vercel, we can use Redis to store events for polling
      const key = `trivia:events:${matchId}`;
      await (redisAdapter as any).client.rpush(key, JSON.stringify(event));
      await (redisAdapter as any).client.expire(key, 300);
      return;
    }
    
    const channel = `trivia-${matchId}`;
    localEventBus.emit(channel, event);
    const channelQueues = localEventQueue.get(channel);
    if (channelQueues) {
      for (const q of channelQueues.values()) {
        q.push(event);
        if (q.length > 20) q.shift();
      }
    }
  }

  async sendGlobalStats(event: RealtimeEvent): Promise<void> {
    localEventBus.emit('global-stats', event);
  }
}

const localRealtime = new LocalRealtimeService();
const questionService = new QuestionService();
questionService.fetchExternalQuestions().catch(e => console.error("[Mulberry] Warm-up failed:", e));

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
  origin: (origin) => origin, // Allow all origins dynamically
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Local-User-ID'],
  credentials: true,
}));

app.use('*', async (c, next) => {
  const localId = c.req.header('X-Local-User-ID') || 'user_anon';
  
  c.set('questionService', questionService);
  c.set('matchService', prodMatchService); // Use Redis if available
  c.set('realtimeService', localRealtime);
  c.set('userId', localId);
  c.set('username', `Player-${localId.slice(-4)}`);
  await next();
});

// ─── Helper ──────────────────────────────────────────────────────────────────

const err = (message: string) => ({ error: true, message });

// ─── Schemas ─────────────────────────────────────────────────────────────────

const CreateMatchSchema = z.object({
  difficulty: z.enum(['easy', 'medium', 'hard']),
  isPublic: z.boolean(),
  isAi: z.boolean().optional(),
  username: z.string().optional(),
  avatar: z.string().optional().nullable(),
});

const JoinMatchSchema = z.object({ 
  matchId: z.string().min(1),
  username: z.string().optional(),
  avatar: z.string().optional().nullable(),
});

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
    const { difficulty, isPublic, isAi, username, avatar } = parsed.data;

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
      guestId: isAi ? 'ai-bot' : null,
      hostUsername: username || c.get('username'),
      hostAvatar: avatar || null,
      guestUsername: isAi ? 'Mulberry AI' : null,
      guestAvatar: isAi ? 'https://www.redditstatic.com/desktop2x/img/favicon/apple-icon-120x120.png' : null,
      status: isAi ? 'countdown' : 'waiting',
      round: 1,
      maxRounds: MATCH_CONFIG.MAX_ROUNDS,
      scores: { host: 0, guest: 0 },
      difficulty,
      isPublic: isAi ? false : isPublic,
      isAi: !!isAi,
      currentQuestionId: null,
      usedQuestionIds: initialQuestions,
      roundStartTime: null,
      answers: {},
      timingLogs: {},
      createdAt: now,
      expiresAt: now + MATCH_CONFIG.MATCH_EXPIRY_S * 1000,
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
    const { matchId, username, avatar } = parsed.data;

    const match = localMatchStore.get(matchId);
    if (!match) return c.json(err('Match not found. Check the 4-digit code.'), 404);
    if (match.hostId === userId) return c.json(err('You created this match.'), 400);
    if (match.guestId) return c.json(err('Match is full.'), 400);
    if (match.status !== 'waiting') return c.json(err('Match already started.'), 400);

    match.guestId = userId;
    match.guestUsername = username || c.get('username');
    match.guestAvatar = avatar || null;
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
    if (match.status === 'playing') return c.json(err('Round is already in progress'), 400);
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
    
    // Clear answers for the incoming new round
    if (!match.answers) match.answers = {};
    match.answers[match.round] = {};
    
    if (!match.timingLogs) match.timingLogs = {};
    match.timingLogs[match.round] = {};

    match.roundStartTime = Date.now();

    const question = qs.getQuestionById(resolvedId);
    if (!question) return c.json(err('Question not found'), 500);

    // ── AI Opponent Logic ───────────────────────────────────────────────────
    if (match.isAi) {
      const correctProb = match.difficulty === 'easy' ? 0.5 : (match.difficulty === 'medium' ? 0.75 : 0.9);
      const isCorrect = Math.random() < correctProb;
      const aiAnswerIndex = isCorrect ? question.correctIndex : (question.correctIndex + 1) % 4;
      const aiDelay = 2500 + Math.random() * 4500; // 2.5s - 7s

      match.answers[match.round]['ai-bot'] = aiAnswerIndex;
      match.timingLogs[match.round]['ai-bot'] = aiDelay;
    }
    // ────────────────────────────────────────────────────────────────────────

    localMatchStore.set(matchId, match);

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

    console.log('[DEBUG] submit-answer start', { userId, matchId });
    const matchService = c.get('matchService');
    const match = localMatchStore.get(matchId);
    if (!match) return c.json(err('Match not found'), 404);
    
    if (match.status !== 'playing') return c.json(err('Round is not active'), 400);
    if (match.currentQuestionId !== questionId) return c.json(err('Question mismatch'), 400);

    const isHost = match.hostId === userId;
    const isGuest = match.guestId === userId;
    if (!isHost && !isGuest) return c.json(err('Unauthorized'), 403);

    const qs = c.get('questionService');

    // Setup nested objects if not exist
    if (!match.answers) match.answers = {};
    if (!match.answers[match.round]) match.answers[match.round] = {};
    if (!match.timingLogs) match.timingLogs = {};
    if (!match.timingLogs[match.round]) match.timingLogs[match.round] = {};

    // Prevent duplicate answer submissions — timing must be captured exactly once
    if (match.answers[match.round][userId] !== undefined) {
      return c.json({ data: { success: true, isCorrect: false, bothAnswered: false, waitingForOpponent: true, alreadyAnswered: true } });
    }

    // Record answer and server-authoritative timing
    const elapsed = match.roundStartTime ? Date.now() - match.roundStartTime : 0;
    match.answers[match.round][userId] = answerIndex;
    match.timingLogs[match.round][userId] = elapsed;

    const hostAnswered = match.answers[match.round][match.hostId] !== undefined;
    const guestAnswered = match.guestId ? match.answers[match.round][match.guestId] !== undefined : false;
    
    const isCorrect = qs.validateAnswer(questionId, answerIndex);
    const bothAnswered = hostAnswered && guestAnswered;

    if (bothAnswered) {
      match.roundStartTime = null;
      const guestId = match.guestId!;
      const question = qs.getQuestionById(questionId);
      const correctIndex = question?.correctIndex ?? -1;

      // Use the pure resolveRound function for deterministic outcome
      const result = resolveRound(
        {
          playerId: match.hostId,
          answerIndex: match.answers[match.round][match.hostId] ?? -2,
          timeTakenMs: match.timingLogs[match.round][match.hostId] ?? 999999,
        },
        {
          playerId: guestId,
          answerIndex: match.answers[match.round][guestId] ?? -2,
          timeTakenMs: match.timingLogs[match.round][guestId] ?? 999999,
        },
        correctIndex
      );

      // Award point only when there is a winner
      if (result.winnerId === match.hostId) match.scores.host += 1;
      else if (result.winnerId === guestId) match.scores.guest += 1;

      const hostWins = match.scores.host >= MATCH_CONFIG.WINS_NEEDED;
      const guestWins = match.scores.guest >= MATCH_CONFIG.WINS_NEEDED;
      const matchFinished = hostWins || guestWins;

      if (matchFinished) {
        match.status = 'finished';
      } else {
        match.round += 1;
        match.currentQuestionId = null;
      }

      if (c.get('realtimeService')) {
        const question = qs.getQuestionById(questionId);
        const correctText = question?.options[question?.correctIndex ?? -1] ?? '';

        await c.get('realtimeService').sendToMatch(matchId, {
          type: 'ROUND_RESULT',
          payload: { 
            winnerId: result.winnerId,
            resultType: result.resultType,
            correctAnswerIndex: correctIndex,
            correctAnswerText: correctText,
            scores: match.scores,
            match,
            question
          }
        } as any);

        if (matchFinished) {
          const finalWinnerId = hostWins ? match.hostId : (guestWins ? guestId : null);
          await c.get('realtimeService').sendToMatch(matchId, {
            type: 'MATCH_FINISHED',
            payload: { 
              winnerId: finalWinnerId,
              finalScores: match.scores 
            }
          } as any);
        }
      }
    } else {
      if (c.get('realtimeService')) {
        await c.get('realtimeService').sendToMatch(matchId, {
          type: 'ANSWER_SUBMITTED',
          payload: { playerId: userId, username: isHost ? match.hostUsername : (match.guestUsername || 'Guest') }
        } as any);
      }
    }

    if (matchService) {
      await matchService.saveMatch(match);
    } else {
      localMatchStore.set(matchId, match);
    }

    return c.json({ data: { success: true, isCorrect, bothAnswered, waitingForOpponent: !bothAnswered } });
  } catch (err: any) {
    console.error('[LOCAL SERVER ERROR]', err);
    return c.json({ error: true, message: err?.message || 'Internal Server Error' }, 500);
  }
});

// POST /api/rematch — Instant rematch with same players, fresh state
app.post('/api/rematch', async (c) => {
  const userId = c.get('userId');
  try {
    const { matchId } = await c.req.json();
    const match = localMatchStore.get(matchId);
    if (!match) return c.json(err('Match not found'), 404);
    if (match.status !== 'finished') return c.json(err('Match is still in progress'), 400);

    const isPlayer = match.hostId === userId || match.guestId === userId;
    if (!isPlayer) return c.json(err('Unauthorized'), 403);

    // Generate fresh question pool
    const qs = c.get('questionService');
    const freshQuestions: string[] = [];
    for (let i = 0; i < MATCH_CONFIG.MAX_ROUNDS * 2; i++) {
      const q = qs.getRandomQuestion(freshQuestions, match.difficulty);
      freshQuestions.push(q.id);
    }

    // Reset match state in-place — same ID, same players, clean slate
    match.round = 1;
    match.scores = { host: 0, guest: 0 };
    match.answers = {};
    match.timingLogs = {};
    match.currentQuestionId = null;
    match.roundStartTime = null;
    match.usedQuestionIds = freshQuestions;
    match.status = 'countdown';
    match.expiresAt = Date.now() + 3_600_000;
    localMatchStore.set(matchId, match);

    console.log('[LOCAL] Rematch started for match:', matchId);

    await c.get('realtimeService').sendToMatch(matchId, {
      type: 'REMATCH_STARTED',
      payload: { match }
    } as any);
    await c.get('realtimeService').sendToMatch(matchId, {
      type: 'COUNTDOWN_STARTED',
      payload: { startTime: Date.now() }
    } as any);

    return c.json({ data: { match } });
  } catch {
    return c.json(err('Failed to start rematch'), 500);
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

// POST /api/quit-match — Explicitly leave a match
app.post('/api/quit-match', async (c) => {
  const userId = c.get('userId');
  try {
    const { matchId } = await c.req.json();
    const match = localMatchStore.get(matchId);
    if (!match) return c.json({ data: { success: true } });

    const isPlayer = match.hostId === userId || match.guestId === userId;
    if (!isPlayer) return c.json(err('Unauthorized'), 403);

    // Notify opponent that the match is closed/opponent left
    await c.get('realtimeService').sendToMatch(matchId, {
      type: 'MATCH_CLOSED',
      payload: { reason: 'Opponent left' }
    } as any);

    // Remove the match from local store
    localMatchStore.delete(matchId);
    console.log(`[LOCAL] Match ${matchId} closed by ${userId}`);

    return c.json({ data: { success: true } });
  } catch {
    return c.json(err('Failed to quit match'), 500);
  }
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
  const userId = c.req.header('X-Local-User-ID');
  
  if (!channel) return c.json({ error: 'channel required' }, 400);
  if (!userId) return c.json({ error: 'X-Local-User-ID header required' }, 400);

  // 1. Check user-specific queue
  let channelQueues = localEventQueue.get(channel);
  if (!channelQueues) {
    channelQueues = new Map();
    localEventQueue.set(channel, channelQueues);
  }

  let userQueue = channelQueues.get(userId);
  if (!userQueue) {
    userQueue = [];
    channelQueues.set(userId, userQueue);
  }

  if (userQueue.length > 0) {
    const events = [...userQueue];
    channelQueues.set(userId, []); // Clear only THIS user's queue
    return c.json({ events });
  }

  // 2. Wait for next event (long-poll — 10 second timeout)
  const event = await new Promise<RealtimeEvent | null>((resolve) => {
    const handler = (e: RealtimeEvent) => {
      localEventBus.off(channel, handler);
      clearTimeout(timer);
      resolve(e);
    };
    
    localEventBus.once(channel, handler);

    const timer = setTimeout(() => {
      localEventBus.off(channel, handler);
      resolve(null);
    }, 10000);
  });

  return c.json({ events: event ? [event] : [] });
});

// Health check
app.get('/health', (c) => c.json({ status: 'ok', env: 'local-dev', uptime: process.uptime() }));

export default app;
