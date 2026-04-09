import { Devvit } from '@devvit/public-api';
import { MatchService } from './services/matchService.js';
import { QuestionService } from './services/questionService.js';
import { RealtimeService } from './services/realtimeService.js';
import { StatsService } from './services/statsService.js';
import { rateLimit } from './services/rateLimiter.js';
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
});

const JoinMatchSchema = z.object({
  matchId: z.string().min(1).max(10),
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
        context.ui.webView.postMessage('mulberry-web', data as any);
      } catch (err) {
        console.error('[Mulberry] postMessage failed:', err);
      }
    };

    /** Send a typed API response keyed to a requestId. */
    const apiRespond = (requestId: string | undefined, data: unknown, status = 200) => {
      respond({ type: 'API_RESPONSE', payload: { requestId, data, status } });
    };

    /** Main async handler — routes API_REQUEST messages from the webview. */
    const handleWebviewMessage = async (rawMsg: unknown) => {
      // Defensively unwrap Devvit's potential envelope wrapper
      const msg = (rawMsg as any)?.data ?? (rawMsg as any);
      if (!msg || typeof msg !== 'object') return;

      // ── Handshake: webview signals it has loaded ──────────────────────────
      if (msg.type === 'WEBVIEW_READY') {
        await ensureQuestions();
        try {
          const currentUser = await context.reddit.getCurrentUser();
          respond({
            type: 'DEVVIT_INIT',
            payload: {
              userId: context.userId,
              username: currentUser?.username ?? 'Redditor',
              postId: context.postId,
            },
          });
        } catch (err) {
          console.error('[Mulberry] getCurrentUser failed:', err);
          respond({
            type: 'DEVVIT_INIT',
            payload: {
              userId: context.userId ?? 'anonymous',
              username: 'Redditor',
              postId: context.postId,
            },
          });
        }
        return;
      }

      if (msg.type !== 'API_REQUEST') return;

      // ── API Request Routing ───────────────────────────────────────────────
      const { method, path, body, requestId } = msg.payload ?? {};
      const userId = context.userId;
      if (!userId) return apiRespond(requestId, { error: true, message: 'Unauthorized' }, 401);

      const matchSvc = new MatchService(context.redis);
      const realtimeSvc = new RealtimeService(context.realtime);
      const statsSvc = new StatsService(context.redis);

      try {
        // ── POST /api/create-match ──────────────────────────────────────────
        if (path === '/api/create-match' && method === 'POST') {
          const rl = await rateLimit(context.redis, userId, 'create', 10, 60);
          if (!rl.success) return apiRespond(requestId, { error: true, message: 'Rate limit exceeded. Try again shortly.' }, 429);

          const parsed = CreateMatchSchema.safeParse(body);
          if (!parsed.success) return apiRespond(requestId, { error: true, message: 'Invalid request body.' }, 400);
          const { difficulty, isPublic } = parsed.data;

          await ensureQuestions();
          const initialQuestions: string[] = [];
          for (let i = 0; i < MATCH_CONFIG.MAX_ROUNDS * 2; i++) {
            const q = questionService.getRandomQuestion(initialQuestions, difficulty);
            initialQuestions.push(q.id);
          }

          let username = 'Redditor';
          try { username = (await context.reddit.getCurrentUser())?.username ?? 'Redditor'; } catch {}

          const match = await matchSvc.createMatch(userId, username, null, difficulty, isPublic, initialQuestions);
          await statsSvc.incrementActiveMatches();
          return apiRespond(requestId, { data: { match } });
        }

        // ── POST /api/join-match ────────────────────────────────────────────
        if (path === '/api/join-match' && method === 'POST') {
          const rl = await rateLimit(context.redis, userId, 'join', 30, 60);
          if (!rl.success) return apiRespond(requestId, { error: true, message: 'Rate limit exceeded.' }, 429);

          const parsed = JoinMatchSchema.safeParse(body);
          if (!parsed.success) return apiRespond(requestId, { error: true, message: 'Invalid match code.' }, 400);
          const { matchId } = parsed.data;

          let username = 'Redditor';
          try { username = (await context.reddit.getCurrentUser())?.username ?? 'Redditor'; } catch {}

          const result = await matchSvc.joinMatch(matchId, userId, username, null);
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
          match.answeredBy = null;
          match.roundStartTime = Date.now();

          await matchSvc.saveMatch(match);

          const question = questionService.getQuestionById(resolvedId);
          if (!question) return apiRespond(requestId, { error: true, message: 'Failed to load question. Try again.' }, 500);

          // Never send the correct answer to the client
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
          if (match.answeredBy) return apiRespond(requestId, { error: true, message: 'Round already answered' }, 400);
          if (match.currentQuestionId !== questionId) return apiRespond(requestId, { error: true, message: 'Question mismatch' }, 400);

          const isHost = match.hostId === userId;
          const isGuest = match.guestId === userId;
          if (!isHost && !isGuest) return apiRespond(requestId, { error: true, message: 'Unauthorized' }, 403);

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
            await matchSvc.saveMatch(match);
            await realtimeSvc.sendToMatch(matchId, {
              type: 'ANSWER_SUBMITTED',
              payload: { playerId: userId, username: isHost ? match.hostUsername : (match.guestUsername ?? 'Guest') }
            });
            return apiRespond(requestId, { data: { waitingForOpponent: true, match } });
          }

          // BOTH answered! Calculate round winner.
          match.roundStartTime = null;

          await ensureQuestions();
          const hostAnswer = match.answers[match.round][match.hostId];
          const guestAnswer = match.answers[match.round][match.guestId!];
          const hostCorrect = questionService.validateAnswer(questionId, hostAnswer);
          const guestCorrect = questionService.validateAnswer(questionId, guestAnswer);
          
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

          const question = questionService.getQuestionById(questionId);

          if (matchFinished) {
            match.status = 'finished';
          } else {
            match.round += 1;
            match.currentQuestionId = null;
          }

          const expiry = matchFinished ? Date.now() + MATCH_CONFIG.FINISHED_EXPIRY_S * 1000 : undefined;
          await matchSvc.saveMatch(match, expiry);

          await realtimeSvc.sendToMatch(matchId, {
            type: 'ROUND_RESULT',
            payload: {
              winnerId,
              correctAnswerIndex: question?.correctIndex ?? 0,
              scores: match.scores,
            },
          });

          if (matchFinished) {
            await realtimeSvc.sendToMatch(matchId, {
              type: 'MATCH_FINISHED',
              payload: {
                winnerId: hostWins ? match.hostId : match.guestId!,
                finalScores: match.scores,
              },
            });
            await statsSvc.decrementActiveMatches();
          }

          return apiRespond(requestId, { data: { isCorrect: questionService.validateAnswer(questionId, answerIndex), matchFinished, match } });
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

    return (
      <vstack height="100%" width="100%" alignment="middle center">
        <webview
          id="mulberry-web"
          url="index.html"
          width="100%"
          height="100%"
          onMessage={handleWebviewMessage}
        />
      </vstack>
    );
  },
});

export default Devvit;
