import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { z } from 'zod';
import { MatchService } from './services/matchService';
import { QuestionService } from './services/questionService';
import { RealtimeService } from './services/realtimeService';
import { StatsService } from './services/statsService';
import { rateLimit } from './services/rateLimiter';
import { resolveRound } from './services/resolveRound';
import { MATCH_CONFIG } from '../shared/constants';
import { Difficulty } from '../shared/types';
import { MatchState, RealtimeEvent } from '../shared/types';
import { EventEmitter } from 'events';

import { UpstashRedisAdapter } from './adapters/upstashAdapter';

const localMatchStore = new Map<string, MatchState>();
const localEventBus = new EventEmitter();
const localEventQueue = new Map<string, Map<string, RealtimeEvent[]>>();

const useRedis = !!process.env.UPSTASH_REDIS_REST_URL;
const redisAdapter = useRedis ? new UpstashRedisAdapter() : null;
const prodMatchService = redisAdapter ? new MatchService(redisAdapter as any) : null;

class LocalRealtimeService extends RealtimeService {
  constructor() { super(null as any); }
  async sendToMatch(matchId: string, event: RealtimeEvent): Promise<void> {
    if (useRedis && redisAdapter) {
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
  async sendGlobalStats(): Promise<void> {}
}

const localRealtime = new LocalRealtimeService();
const questionService = new QuestionService();
questionService.fetchExternalQuestions().catch(e => console.error("[Mulberry] Warm-up failed:", e));

const app = new Hono<{
  Variables: {
    matchService: MatchService | null, questionService: QuestionService, realtimeService: RealtimeService, statsService: StatsService | null, userId: string, username: string, avatar: string | null
  };
}>();

app.use('*', cors({
  origin: (origin) => origin, allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Local-User-ID'], credentials: true,
}));

app.use('*', async (c, next) => {
  const localId = c.req.header('X-Local-User-ID') || 'user_anon';
  c.set('questionService', questionService); c.set('matchService', prodMatchService); c.set('realtimeService', localRealtime); c.set('userId', localId); c.set('username', `Player-${localId.slice(-4)}`);
  await next();
});

const err = (message: string) => ({ error: true, message });

app.post('/api/create-match', async (c) => {
  const userId = c.get('userId');
  try {
    const { difficulty, isPublic, isAi, username, avatar } = await c.req.json();
    const qs = c.get('questionService');
    const questions: string[] = [];
    for (let i = 0; i < MATCH_CONFIG.MAX_ROUNDS * 2; i++) {
        const q = qs.getRandomQuestion(questions, difficulty);
        questions.push(q.id);
    }
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    const match: MatchState = {
      id: code, hostId: userId, guestId: isAi ? 'ai-bot' : null, hostUsername: username || c.get('username'), hostAvatar: avatar || null, guestUsername: isAi ? 'Mulberry AI' : null, guestAvatar: isAi ? 'https://www.redditstatic.com/desktop2x/img/favicon/apple-icon-120x120.png' : null,
      status: isAi ? 'countdown' : 'waiting', round: 1, maxRounds: MATCH_CONFIG.MAX_ROUNDS, scores: { host: 0, guest: 0 }, difficulty, isPublic: isAi ? false : isPublic, isAi: !!isAi, currentQuestionId: null, usedQuestionIds: questions, roundStartTime: null, answers: {}, timingLogs: {}, createdAt: Date.now(), expiresAt: Date.now() + MATCH_CONFIG.MATCH_EXPIRY_S * 1000,
    };
    localMatchStore.set(code, match);
    return c.json({ data: { match } });
  } catch { return c.json(err('Failed'), 500); }
});

app.post('/api/join-match', async (c) => {
  const userId = c.get('userId');
  try {
    const { matchId, username, avatar } = await c.req.json();
    const match = localMatchStore.get(matchId);
    if (!match || match.status !== 'waiting' || match.guestId) return c.json(err('Invalid'), 400);
    match.guestId = userId; match.guestUsername = username || c.get('username'); match.guestAvatar = avatar || null; match.status = 'countdown';
    localRealtime.sendToMatch(matchId, { type: 'PLAYER_JOINED', payload: { match } } as any);
    localRealtime.sendToMatch(matchId, { type: 'COUNTDOWN_STARTED', payload: { startTime: Date.now() } } as any);
    return c.json({ data: { match } });
  } catch { return c.json(err('Failed'), 500); }
});

app.post('/api/start-round', async (c) => {
  const userId = c.get('userId');
  try {
    const { matchId } = await c.req.json();
    const match = localMatchStore.get(matchId);
    if (!match || (match.hostId !== userId && !match.isAi) || match.status === 'playing' || match.status === 'finished' || match.round > match.maxRounds) return c.json(err('Invalid'), 400);
    const qs = c.get('questionService');
    const qid = match.usedQuestionIds[match.round - 1] || qs.getRandomQuestion(match.usedQuestionIds, match.difficulty).id;
    match.currentQuestionId = qid; match.status = 'playing'; match.roundStartTime = Date.now(); match.answers[match.round] = {}; 
    
    if (!match.timingLogs) match.timingLogs = {};
    match.timingLogs[match.round] = {};

    const question = qs.getQuestionById(qid);
    if (match.isAi) {
      match.answers[match.round]['ai-bot'] = Math.random() > 0.3 ? question!.correctIndex : 0;
      match.timingLogs[match.round]['ai-bot'] = 2000 + Math.random() * 3000;
    }
    const { correctIndex, ...safe } = question!;
    localRealtime.sendToMatch(matchId, { type: 'ROUND_STARTED', payload: { question: safe, round: match.round, match } } as any);
    return c.json({ data: { question: safe, match } });
  } catch { return c.json(err('Failed'), 500); }
});

app.post('/api/submit-answer', async (c) => {
  const userId = c.get('userId');
  try {
    const { matchId, questionId, answerIndex } = await c.req.json();
    const match = localMatchStore.get(matchId);
    if (!match || match.status !== 'playing' || match.answers[match.round]?.[userId] !== undefined) return c.json(err('Invalid'), 400);
    match.answers[match.round][userId] = answerIndex;
    
    if (!match.timingLogs) match.timingLogs = {};
    if (!match.timingLogs[match.round]) match.timingLogs[match.round] = {};
    match.timingLogs[match.round][userId] = Date.now() - (match.roundStartTime || Date.now());

    const both = match.answers[match.round][match.hostId] !== undefined && (match.guestId ? match.answers[match.round][match.guestId] !== undefined : false);
    if (both) {
      const qs = c.get('questionService');
      const q = qs.getQuestionById(questionId)!;
      const res = resolveRound({ playerId: match.hostId, answerIndex: match.answers[match.round][match.hostId], timeTakenMs: match.timingLogs![match.round][match.hostId] },
                               { playerId: match.guestId!, answerIndex: match.answers[match.round][match.guestId!], timeTakenMs: match.timingLogs![match.round][match.guestId!] }, q.correctIndex);
      if (res.winnerId === match.hostId) match.scores.host++; else if (res.winnerId === match.guestId) match.scores.guest++;
      
      const isFinalRound = match.round >= match.maxRounds;
      if (isFinalRound) {
        match.status = 'finished';
        const finalWinnerId = match.scores.host > match.scores.guest ? match.hostId : (match.scores.guest > match.scores.host ? match.guestId : null);
        localRealtime.sendToMatch(matchId, { type: 'ROUND_RESULT', payload: { winnerId: res.winnerId, resultType: res.resultType, correctAnswerIndex: q.correctIndex, correctAnswerText: q.options[q.correctIndex], scores: match.scores, match, question: q } } as any);
        localRealtime.sendToMatch(matchId, { type: 'MATCH_FINISHED', payload: { winnerId: finalWinnerId, finalScores: match.scores } } as any);
      } else {
        match.round++;
        match.status = 'countdown';
        localRealtime.sendToMatch(matchId, { type: 'ROUND_RESULT', payload: { winnerId: res.winnerId, resultType: res.resultType, correctAnswerIndex: q.correctIndex, correctAnswerText: q.options[q.correctIndex], scores: match.scores, match, question: q } } as any);
      }
    }
    return c.json({ data: { success: true, bothAnswered: both } });
  } catch { return c.json(err('Failed'), 500); }
});

app.post('/api/rematch', async (c) => {
  const userId = c.get('userId');
  try {
    const { matchId } = await c.req.json();
    const match = localMatchStore.get(matchId);
    if (!match || match.status !== 'finished') return c.json(err('Invalid'), 400);
    match.round = 1; match.scores = { host: 0, guest: 0 }; match.answers = {}; match.timingLogs = {}; match.status = 'countdown';
    localRealtime.sendToMatch(matchId, { type: 'REMATCH_STARTED', payload: { match } } as any);
    localRealtime.sendToMatch(matchId, { type: 'COUNTDOWN_STARTED', payload: { startTime: Date.now() } } as any);
    return c.json({ data: { match } });
  } catch { return c.json(err('Failed'), 500); }
});

app.get('/api/match/:id', (c) => c.json({ data: { match: localMatchStore.get(c.req.param('id')) } }));
app.get('/api/list-matches', (c) => c.json({ data: { matches: Array.from(localMatchStore.values()).filter(m => m.isPublic && m.status === 'waiting') } }));
app.get('/api/realtime/poll', async (c) => {
  const channel = c.req.query('channel'); const uid = c.req.header('X-Local-User-ID');
  if (!channel || !uid) return c.json({ error: 'Missing' }, 400);
  let q = localEventQueue.get(channel)?.get(uid);
  if (!q) { if (!localEventQueue.has(channel)) localEventQueue.set(channel, new Map()); localEventQueue.get(channel)!.set(uid, []); q = []; }
  if (q.length > 0) { const evs = [...q]; localEventQueue.get(channel)!.set(uid, []); return c.json({ events: evs }); }
  const ev = await new Promise(r => { 
    const h = (e: any) => { localEventBus.off(channel, h); clearTimeout(t); r(e); }; 
    localEventBus.once(channel, h); const t = setTimeout(() => { localEventBus.off(channel, h); r(null); }, 10000); 
  });
  return c.json({ events: ev ? [ev] : [] });
});

export default app;
