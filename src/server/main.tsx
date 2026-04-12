import { Devvit } from '@devvit/public-api';
import { MatchService } from './services/matchService.js';
import { QuestionService } from './services/questionService.js';
import { RealtimeService } from './services/realtimeService.js';
import { StatsService } from './services/statsService.js';
import { UserService } from './services/userService.js';
import { rateLimit } from './services/rateLimiter.js';
import { resolveRound } from './services/resolveRound.js';
import { MATCH_CONFIG } from '../shared/constants.js';
import { z } from 'zod';

// ─── App Configuration ───────────────────────────────────────────────────────

Devvit.configure({
  redditAPI: true,
  redis: true,
  realtime: true,
  http: true,  // Required for OpenTDB question fetching
});

// ─── Validation Schemas ──────────────────────────────────────────────────────

const CreateMatchSchema = z.object({
  difficulty: z.enum(['easy', 'medium', 'hard']),
  isPublic: z.boolean(),
  isAi: z.boolean().optional(),
  username: z.string().min(2).max(10).regex(/^[a-zA-Z]*$/),
});

const JoinMatchSchema = z.object({
  matchId: z.string().min(1).max(10),
  username: z.string().min(2).max(10).regex(/^[a-zA-Z]*$/),
});

const SubmitAnswerSchema = z.object({
  matchId: z.string(),
  questionId: z.string(),
  answerIndex: z.number().int().min(-1).max(3),
});

// ─── Shared Question Service (cold-start singleton) ──────────────────────────
// Questions are fetched once per cold start; the static fallback is always available.
const questionService = new QuestionService();
let questionsFetched = false;

const ensureQuestions = async () => {
  if (!questionsFetched) {
    questionsFetched = true;
    await questionService.fetchExternalQuestions();
  }
};

// ─── Custom Post Type ────────────────────────────────────────────────────────

Devvit.addCustomPostType({
  name: 'Mulberry Trivia',
  description: 'A fast, competitive 1v1 trivia game for Reddit',

  render: (context) => {
    /** Send a message to the webview. */
    const respond = (data: unknown) => {
      try {
        context.ui.webView.postMessage('spotify-web', data as any);
      } catch (err) {
        console.error('[Mulberry] postMessage failed:', err);
      }
    };

    /** Send a typed API response keyed to a requestId. */
    const apiRespond = (requestId: string | undefined, data: unknown, status = 200) => {
      respond({ type: 'API_RESPONSE', payload: { requestId, data, status } });
    };

    /** Global API handler */
    const handleApiRequest = async (method: string, path: string, body: any, requestId: string | undefined) => {
      const matchSvc = new MatchService(context.redis);
      const realtimeSvc = new RealtimeService(context.realtime);
      const statsSvc = new StatsService(context.redis);

      try {
        const userId = context.userId;
        if (!userId) return apiRespond(requestId, { error: true, message: 'Unauthorized' }, 401);

        // ── POST /api/create-match ──────────────────────────────────────────
        if (path === '/api/create-match' && method === 'POST') {
          const rl = await rateLimit(context.redis, userId, 'create', 10, 60);
          if (!rl.success) return apiRespond(requestId, { error: true, message: 'Rate limit exceeded. Try again shortly.' }, 429);

          const parsed = CreateMatchSchema.safeParse(body);
          if (!parsed.success) return apiRespond(requestId, { error: true, message: 'Invalid settings or username.' }, 400);
          const { difficulty, isPublic, isAi, username: customUsername } = parsed.data;

          await ensureQuestions();
          const initialQuestions: string[] = [];
          for (let i = 0; i < MATCH_CONFIG.MAX_ROUNDS * 2; i++) {
            const q = questionService.getRandomQuestion(initialQuestions, difficulty);
            initialQuestions.push(q.id);
          }

          const avatarUrl = await (await context.reddit.getCurrentUser())?.getSnoovatarUrl().catch(() => null);
          const match = await matchSvc.createMatch(userId, customUsername, avatarUrl ?? null, difficulty, isPublic, initialQuestions, !!isAi);
          await statsSvc.incrementActiveMatches();
          return apiRespond(requestId, { data: { match } });
        }

        // ── POST /api/join-match ────────────────────────────────────────────
        if (path === '/api/join-match' && method === 'POST') {
          const rl = await rateLimit(context.redis, userId, 'join', 30, 60);
          if (!rl.success) return apiRespond(requestId, { error: true, message: 'Rate limit exceeded.' }, 429);

          const parsed = JoinMatchSchema.safeParse(body);
          if (!parsed.success) return apiRespond(requestId, { error: true, message: 'Invalid match code or username.' }, 400);
          const { matchId, username: customUsername } = parsed.data;

          const avatarUrl = await (await context.reddit.getCurrentUser())?.getSnoovatarUrl().catch(() => null);
          const result = await matchSvc.joinMatch(matchId, userId, customUsername, avatarUrl ?? null);
          if (result.error) return apiRespond(requestId, { error: true, message: result.error }, 400);

          const match = result.match!;
          await realtimeSvc.sendToMatch(matchId, { type: 'PLAYER_JOINED', payload: { match } });
          await realtimeSvc.sendToMatch(matchId, { type: 'COUNTDOWN_STARTED', payload: { startTime: Date.now() } });

          return apiRespond(requestId, { data: { match } });
        }

        // ── POST /api/start-round ───────────────────────────────────────────
        if (path === '/api/start-round' && method === 'POST') {
          const matchId = body?.matchId;
          if (!matchId) return apiRespond(requestId, { error: true, message: 'matchId required' }, 400);

          const match = await matchSvc.getMatch(matchId);
          if (!match) return apiRespond(requestId, { error: true, message: 'Match not found' }, 404);
          if (!match.guestId) return apiRespond(requestId, { error: true, message: 'Waiting for opponent...' }, 400);
          if (match.hostId !== userId) return apiRespond(requestId, { error: true, message: 'Only the host can start' }, 403);
          if (match.status === 'playing') return apiRespond(requestId, { error: true, message: 'Round is already in progress' }, 400);
          if (match.status === 'finished') return apiRespond(requestId, { error: true, message: 'Match is already over' }, 400);

          await ensureQuestions();
          const questionIndex = match.round - 1;
          let resolvedId = match.usedQuestionIds[questionIndex];
          if (!resolvedId) {
            const fallback = questionService.getRandomQuestion(match.usedQuestionIds, match.difficulty);
            match.usedQuestionIds.push(fallback.id);
            resolvedId = fallback.id;
          }

          match.currentQuestionId = resolvedId;
          match.status = 'playing';
          
          if (!match.answers) match.answers = {};
          match.answers[match.round] = {};
          match.roundStartTime = Date.now();
          
          if (!match.answers) match.answers = {};
          match.answers[match.round] = {};
          if (!match.timingLogs) match.timingLogs = {};
          match.timingLogs[match.round] = {};

          if (match.isAi) {
            const question = questionService.getQuestionById(resolvedId);
            if (question) {
              const correctProb = match.difficulty === 'easy' ? 0.5 : (match.difficulty === 'medium' ? 0.75 : 0.9);
              const isCorrect = Math.random() < correctProb;
              const aiAnswerIndex = isCorrect ? question.correctIndex : (question.correctIndex + 1) % 4;
              const aiDelay = 2500 + Math.random() * 4500; // 2.5s - 7s
              match.answers[match.round]['ai-bot'] = aiAnswerIndex;
              match.timingLogs[match.round]['ai-bot'] = aiDelay;
            }
          }

          await matchSvc.saveMatch(match);

          const question = questionService.getQuestionById(resolvedId);
          if (!question) return apiRespond(requestId, { error: true, message: 'Failed to load question. Try again.' }, 500);

          const { correctIndex: _ci, ...safeQuestion } = question;

          await realtimeSvc.sendToMatch(matchId, {
            type: 'ROUND_STARTED',
            payload: { question: safeQuestion, round: match.round, match },
          });

          return apiRespond(requestId, { data: { success: true, question: safeQuestion, match } });
        }

        // ── POST /api/submit-answer ─────────────────────────────────────────
        if (path === '/api/submit-answer' && method === 'POST') {
          const rl = await rateLimit(context.redis, userId, 'answer', 60, 60);
          if (!rl.success) return apiRespond(requestId, { error: true, message: 'Rate limit exceeded.' }, 429);

          const parsed = SubmitAnswerSchema.safeParse(body);
          if (!parsed.success) return apiRespond(requestId, { error: true, message: 'Invalid submission.' }, 400);
          const { matchId, questionId, answerIndex } = parsed.data;

          const match = await matchSvc.getMatch(matchId);
          if (!match) return apiRespond(requestId, { error: true, message: 'Match not found' }, 404);
          if (match.status !== 'playing') return apiRespond(requestId, { error: true, message: 'Round is not active' }, 400);
          if (match.currentQuestionId !== questionId) return apiRespond(requestId, { error: true, message: 'Question mismatch' }, 400);

          const isHost = match.hostId === userId;
          const isGuest = match.guestId === userId;
          if (!isHost && !isGuest) return apiRespond(requestId, { error: true, message: 'Unauthorized' }, 403);

          // Prevent duplicate answer submissions — timing captured exactly once
          if (match.answers[match.round]?.[userId] !== undefined) {
            return apiRespond(requestId, { data: { waitingForOpponent: true, alreadyAnswered: true, match } });
          }

          if (!match.answers) match.answers = {};
          if (!match.answers[match.round]) match.answers[match.round] = {};
          match.answers[match.round][userId] = answerIndex;

          if (!match.timingLogs) match.timingLogs = {};
          if (!match.timingLogs[match.round]) match.timingLogs[match.round] = {};
          const timeTaken = match.roundStartTime ? Date.now() - match.roundStartTime : 0;
          match.timingLogs[match.round][userId] = timeTaken;

          const hostAnswered = match.answers[match.round][match.hostId] !== undefined;
          const guestAnswered = match.answers[match.round][match.guestId!] !== undefined;

          if (!hostAnswered || !guestAnswered) {
            await matchSvc.saveMatch(match);
            await realtimeSvc.sendToMatch(matchId, {
              type: 'ANSWER_SUBMITTED',
              payload: { playerId: userId, username: isHost ? match.hostUsername : (match.guestUsername ?? 'Guest') }
            });
            return apiRespond(requestId, { data: { waitingForOpponent: true, match } });
          }

          match.roundStartTime = null;
          await ensureQuestions();
          const guestId = match.guestId || '';
          const question = questionService.getQuestionById(questionId);
          const correctIndex = question?.correctIndex ?? -1;

          // Use the pure resolveRound function for deterministic outcome
          const result = resolveRound(
            {
              playerId: match.hostId,
              answerIndex: match.answers[match.round][match.hostId] ?? -2,
              timeTakenMs: match.timingLogs[match.round]?.[match.hostId] ?? 999999,
            },
            {
              playerId: guestId,
              answerIndex: match.answers[match.round][guestId] ?? -2,
              timeTakenMs: match.timingLogs[match.round]?.[guestId] ?? 999999,
            },
            correctIndex
          );

          // Award point only when there is a winner
          if (result.winnerId === match.hostId) match.scores.host += 1;
          else if (result.winnerId === guestId) match.scores.guest += 1;

          const hostWins = match.scores.host >= MATCH_CONFIG.WINS_NEEDED;
          const guestWins = match.scores.guest >= MATCH_CONFIG.WINS_NEEDED;
          const matchFinished = hostWins || guestWins || match.round >= (match.maxRounds || MATCH_CONFIG.MAX_ROUNDS);

          if (matchFinished) match.status = 'finished';
          else {
            match.round += 1;
            match.currentQuestionId = null;
          }

          const expiry = matchFinished ? Date.now() + MATCH_CONFIG.FINISHED_EXPIRY_S * 1000 : undefined;
          await matchSvc.saveMatch(match, expiry);

          await realtimeSvc.sendToMatch(matchId, {
            type: 'ROUND_RESULT',
            payload: { 
              winnerId: result.winnerId, 
              resultType: result.resultType, 
              correctAnswerIndex: correctIndex, 
              correctAnswerText: question?.options[correctIndex] ?? '',
              scores: match.scores, 
              match,
              question
            },
          });

          if (matchFinished) {
            const finalWinnerId = hostWins ? match.hostId : (guestWins ? (match.guestId || '') : null);
            await realtimeSvc.sendToMatch(matchId, {
              type: 'MATCH_FINISHED',
              payload: { winnerId: finalWinnerId, finalScores: match.scores },
            });
            await statsSvc.decrementActiveMatches();
          }

          const finalIsCorrect = questionService.validateAnswer(questionId, answerIndex);
          return apiRespond(requestId, { data: { isCorrect: finalIsCorrect, matchFinished, match } });
        }

        // ── POST /api/rematch — Instant rematch with same players ─────────────
        if (path === '/api/rematch' && method === 'POST') {
          const matchId = body?.matchId;
          if (!matchId) return apiRespond(requestId, { error: true, message: 'matchId required' }, 400);

          const match = await matchSvc.getMatch(matchId);
          if (!match) return apiRespond(requestId, { error: true, message: 'Match not found' }, 404);
          if (match.status !== 'finished') return apiRespond(requestId, { error: true, message: 'Match is still in progress' }, 400);

          const isPlayer = match.hostId === userId || match.guestId === userId;
          if (!isPlayer) return apiRespond(requestId, { error: true, message: 'Unauthorized' }, 403);

          await ensureQuestions();
          const freshQuestions: string[] = [];
          for (let i = 0; i < MATCH_CONFIG.MAX_ROUNDS * 2; i++) {
            const q = questionService.getRandomQuestion(freshQuestions, match.difficulty);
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
          match.expiresAt = Date.now() + MATCH_CONFIG.MATCH_EXPIRY_S * 1000;
          await matchSvc.saveMatch(match);

          await realtimeSvc.sendToMatch(matchId, { type: 'REMATCH_STARTED', payload: { match } });
          await realtimeSvc.sendToMatch(matchId, { type: 'COUNTDOWN_STARTED', payload: { startTime: Date.now() } });

          return apiRespond(requestId, { data: { match } });
        }

        // ── POST /api/quit-match — Explicitly leave a match ───────────────────
        if (path === '/api/quit-match' && method === 'POST') {
          const matchId = body?.matchId;
          if (!matchId) return apiRespond(requestId, { data: { success: true } });

          const match = await matchSvc.getMatch(matchId);
          if (!match) return apiRespond(requestId, { data: { success: true } });

          const isPlayer = match.hostId === userId || match.guestId === userId;
          if (!isPlayer) return apiRespond(requestId, { error: true, message: 'Unauthorized' }, 403);

          // Notify opponent that the match is closed
          await realtimeSvc.sendToMatch(matchId, {
            type: 'MATCH_CLOSED',
            payload: { reason: 'Opponent left' }
          });

          // In Devvit, we don't necessarily delete the match immediately but we expire it quickly
          await (context.redis as any).del(REDIS_KEYS.MATCH(matchId));
          await (context.redis as any).zRem(REDIS_KEYS.WAITING_MATCHES, [matchId]);

          return apiRespond(requestId, { data: { success: true } });
        }

        // ── GET /api/list-matches ───────────────────────────────────────────
        if (path === '/api/list-matches' && method === 'GET') {
          const matches = await matchSvc.listWaitingMatches();
          return apiRespond(requestId, { data: { matches } });
        }

        // ── GET /api/stats ──────────────────────────────────────────────────
        if (path === '/api/stats' && method === 'GET') {
          const stats = await statsSvc.getStats();
          return apiRespond(requestId, { data: stats });
        }

        // ── GET /api/match/:id ──────────────────────────────────────────────
        if (typeof path === 'string' && path.startsWith('/api/match/') && method === 'GET') {
          const matchId = path.slice('/api/match/'.length);
          if (!matchId) return apiRespond(requestId, { error: true, message: 'Match ID required' }, 400);
          const match = await matchSvc.getMatch(matchId);
          if (!match) return apiRespond(requestId, { error: true, message: 'Match not found' }, 404);
          return apiRespond(requestId, { data: { match } });
        }

        return apiRespond(requestId, { error: true, message: 'Endpoint not found' }, 404);
      } catch (err) {
        console.error('[Mulberry] Unhandled error in handler for:', path, err);
        return apiRespond(requestId, { error: true, message: 'An internal error occurred.' }, 500);
      }
    };

    /** Main async handler — routes API_REQUEST messages from the webview. */
    const handleWebviewMessage = async (rawMsg: unknown) => {
      const msg = (rawMsg as any)?.data ?? (rawMsg as any);
      if (!msg || typeof msg !== 'object') return;

      if (msg.type === 'WEBVIEW_READY') {
        await ensureQuestions();
        try {
          const currentUser = await context.reddit.getCurrentUser();
          const username = currentUser?.username ?? 'Redditor';
          const avatarUrl = await currentUser?.getSnoovatarUrl().catch(() => null);
          
          const userSvc = new UserService(context.redis);
          await userSvc.syncUser(context.userId!, username, avatarUrl ?? null);

          respond({
            type: 'DEVVIT_INIT',
            payload: {
              userId: context.userId,
              username,
              avatar: avatarUrl ?? null,
              postId: context.postId,
            },
          });
        } catch (err) {
          console.error('[Mulberry] Auth handshake failed:', err);
          respond({
            type: 'DEVVIT_INIT',
            payload: { userId: context.userId ?? 'anonymous', username: 'Redditor', avatar: null, postId: context.postId },
          });
        }
        return;
      }

      if (msg.type !== 'API_REQUEST') return;
      const { method, path, body, requestId } = msg.payload ?? {};
      await handleApiRequest(method, path, body, requestId);
    };


    return (
      <vstack height="100%" width="100%" alignment="middle center">
        <webview
          id="spotify-web"
          width="100%"
          height="100%"
          onMessage={handleWebviewMessage}
          {...({ url: 'index.html' } as any)}
        />
      </vstack>
    );
  },
});

// ─── Menu Item ──────────────────────────────────────────────────────────────
Devvit.addMenuItem({
  label: 'Create Mulberry Trivia Post',
  location: 'subreddit',
  onPress: async (_event, context) => {
    const { reddit, ui } = context;
    const subreddit = await reddit.getCurrentSubreddit();
    await reddit.submitCustomPost({
      title: 'Mulberry Trivia Match',
      subredditName: subreddit.name,
    });
    ui.showToast('Mulberry Trivia post created!');
  },
});

export default Devvit;
