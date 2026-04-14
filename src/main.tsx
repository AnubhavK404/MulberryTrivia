/** @jsx Devvit.createElement */
/** @jsxFrag Devvit.Fragment */
import { Devvit, useState } from '@devvit/public-api';
import { Hono } from 'hono';
import { MatchService } from './server/services/matchService';
import { QuestionService } from './server/services/questionService';
import { RealtimeService } from './server/services/realtimeService';
import { StatsService } from './server/services/statsService';
import { UserService } from './server/services/userService';
import { rateLimit } from './server/services/rateLimiter';
import { resolveRound } from './server/services/resolveRound';
import { MATCH_CONFIG, REDIS_KEYS } from './shared/constants';
import { z } from 'zod';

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

const questionService = new QuestionService();
let questionsFetched = false;

const ensureQuestions = async () => {
  if (!questionsFetched) {
    questionsFetched = true;
    await questionService.fetchExternalQuestions();
  }
};

const app = new Hono();

app.post('/internal/menu/create-trivia', async (c) => {
  try {
    const context: any = (c as any).execution;
    if (!context) return c.json({ error: 'No context' }, 500);
    const { reddit } = context;
    const subreddit = await reddit.getCurrentSubreddit();
    await (reddit as any).submitCustomPost({
      subredditName: subreddit.name,
      title: "🍇 Mulberry Trivia 1v1 - Join the Match!",
      userGeneratedContent: { text: "" },
      entry: "default",
    });
    return c.json({ success: true, message: "Created!" });
  } catch (error) {
    return c.json({ success: false }, 500);
  }
});

Devvit.addCustomPostType({
  name: 'Mulberry Trivia',
  description: 'A fast, competitive 1v1 trivia game for Reddit',
  render: (context) => {
    const [webviewReady, setWebviewReady] = useState(false);
    const respond = (data: unknown) => {
      try { context.ui.webView.postMessage('spotify-web', data as any); } catch (err) {}
    };
    const apiRespond = (requestId: string | undefined, data: unknown, status = 200) => {
      respond({ type: 'API_RESPONSE', payload: { requestId, data, status } });
    };
    const handleApiRequest = async (method: string, path: string, body: any, requestId: string | undefined) => {
      const matchSvc = new MatchService(context.redis);
      const realtimeSvc = new RealtimeService(context.realtime);
      const userId = context.userId;
      if (!userId) return apiRespond(requestId, { error: true, message: 'Unauthorized' }, 401);

      try {
        if (path === '/api/create-match' && method === 'POST') {
          const parsed = CreateMatchSchema.safeParse(body);
          if (!parsed.success) return apiRespond(requestId, { error: true }, 400);
          const { difficulty, isPublic, isAi, username } = parsed.data;
          await ensureQuestions();
          const initialQs: string[] = [];
          for (let i = 0; i < MATCH_CONFIG.MAX_ROUNDS * 2; i++) {
            const q = questionService.getRandomQuestion(initialQs, difficulty);
            initialQs.push(q.id);
          }
          const avatarUrl = await (await context.reddit.getCurrentUser())?.getSnoovatarUrl().catch(() => null);
          const match = await matchSvc.createMatch(userId, username, avatarUrl ?? null, difficulty, isPublic, initialQs, !!isAi);
          return apiRespond(requestId, { data: { match } });
        }
        if (path === '/api/join-match' && method === 'POST') {
          const { matchId, username } = body;
          const avatarUrl = await (await context.reddit.getCurrentUser())?.getSnoovatarUrl().catch(() => null);
          const result = await matchSvc.joinMatch(matchId, userId, username, avatarUrl ?? null);
          if (result.error) return apiRespond(requestId, { error: true, message: result.error }, 400);
          await realtimeSvc.sendToMatch(matchId, { type: 'PLAYER_JOINED', payload: { match: result.match! } });
          return apiRespond(requestId, { data: { match: result.match } });
        }
        if (path === '/api/start-round' && method === 'POST') {
          const { matchId } = body;
          const match = await matchSvc.getMatch(matchId);
          if (!match || match.hostId !== userId || match.status === 'playing') return apiRespond(requestId, { error: true }, 400);
          await ensureQuestions();
          const qid = match.usedQuestionIds[match.round - 1] || questionService.getRandomQuestion(match.usedQuestionIds, match.difficulty).id;
          match.currentQuestionId = qid; match.status = 'playing'; match.roundStartTime = Date.now();
          match.answers = match.answers || {}; match.answers[match.round] = {};
          
          if (!match.timingLogs) match.timingLogs = {};
          match.timingLogs[match.round] = {};

          if (match.isAi) {
            const question = questionService.getQuestionById(qid);
            if (question) {
              match.answers[match.round]['ai-bot'] = Math.random() < 0.7 ? question.correctIndex : 0;
              match.timingLogs[match.round]['ai-bot'] = 2500 + Math.random() * 3000;
            }
          }
          await matchSvc.saveMatch(match);
          const question = questionService.getQuestionById(qid);
          const { correctIndex, ...safe } = question!;
          await realtimeSvc.sendToMatch(matchId, { type: 'ROUND_STARTED', payload: { question: safe, round: match.round, match } });
          return apiRespond(requestId, { data: { question: safe, match } });
        }
        if (path === '/api/submit-answer' && method === 'POST') {
          const { matchId, questionId, answerIndex } = body;
          const match = await matchSvc.getMatch(matchId);
          if (!match || (match.status !== 'playing' && match.status !== 'countdown')) return apiRespond(requestId, { error: true }, 400);
          
          match.answers[match.round] = match.answers[match.round] || {};
          if (match.answers[match.round][userId] !== undefined) return apiRespond(requestId, { data: { alreadyAnswered: true, match } });
          
          match.answers[match.round][userId] = answerIndex;
          if (!match.timingLogs) match.timingLogs = {};
          if (!match.timingLogs[match.round]) match.timingLogs[match.round] = {};
          match.timingLogs[match.round][userId] = Date.now() - (match.roundStartTime || Date.now());

          const hostDone = match.answers[match.round][match.hostId] !== undefined;
          const guestDone = match.answers[match.round][match.guestId!] !== undefined;
          
          const playerUsername = userId === match.hostId ? match.hostUsername : (match.guestUsername ?? 'Guest');

          if (!hostDone || !guestDone) {
            await matchSvc.saveMatch(match);
            await realtimeSvc.sendToMatch(matchId, { type: 'ANSWER_SUBMITTED', payload: { playerId: userId, username: playerUsername } });
            return apiRespond(requestId, { data: { match } });
          }

          const question = questionService.getQuestionById(questionId)!;
          const res = resolveRound(
            { playerId: match.hostId, answerIndex: match.answers[match.round][match.hostId], timeTakenMs: match.timingLogs![match.round][match.hostId] }, 
            { playerId: match.guestId!, answerIndex: match.answers[match.round][match.guestId!], timeTakenMs: match.timingLogs![match.round][match.guestId!] }, 
            question.correctIndex
          );
          if (res.winnerId === match.hostId) match.scores.host++; else if (res.winnerId === match.guestId) match.scores.guest++;
          const finished = match.round >= match.maxRounds;
          if (finished) match.status = 'finished'; else { match.round++; match.status = 'countdown'; }
          await matchSvc.saveMatch(match);
          await realtimeSvc.sendToMatch(matchId, { 
            type: 'ROUND_RESULT', 
            payload: { 
              winnerId: res.winnerId, 
              resultType: res.resultType, 
              correctAnswerIndex: question.correctIndex, 
              correctAnswerText: question.options[question.correctIndex], 
              scores: match.scores, 
              match, 
              question 
            } 
          });
          if (finished) {
            const winnerId = match.scores.host > match.scores.guest ? match.hostId : (match.scores.guest > match.scores.host ? match.guestId : null);
            await realtimeSvc.sendToMatch(matchId, { type: 'MATCH_FINISHED', payload: { winnerId, finalScores: match.scores } });
          }
          return apiRespond(requestId, { data: { match } });
        }
        return apiRespond(requestId, { error: true }, 404);
      } catch (err) { return apiRespond(requestId, { error: true }, 500); }
    };

    const handleWebviewMessage = async (msg: any) => {
      const data = msg.data ?? msg;
      if (data.type === 'WEBVIEW_READY') {
        setWebviewReady(true);
        const currentUser = await context.reddit.getCurrentUser();
        respond({ type: 'DEVVIT_INIT', payload: { userId: context.userId, username: currentUser?.username ?? 'Redditor', avatar: null, postId: context.postId } });
        return;
      }
      if (data.type === 'API_REQUEST') {
        const { method, path, body, requestId } = data.payload;
        await handleApiRequest(method, path, body, requestId);
      }
    };

    return (
      <vstack height="100%" width="100%" alignment="middle center">
        {/* @ts-ignore */}
        <webview id="spotify-web" width="100%" height="100%" onMessage={handleWebviewMessage} url="index.html" />
      </vstack>
    );
  },
});

Devvit.addTrigger({
  event: 'AppInstall',
  onEvent: async (_, context) => {
    const sr = await context.reddit.getCurrentSubreddit();
    await (context.reddit as any).submitCustomPost({
      title: '🫐 Mulberry Trivia Match',
      subredditName: sr.name,
      userGeneratedContent: { text: "" },
      entry: 'default',
    });
  },
});

Devvit.addMenuItem({
  label: 'Start Mulberry Trivia',
  location: 'subreddit',
  onPress: async (_, context) => {
    const sr = await context.reddit.getCurrentSubreddit();
    await (context.reddit as any).submitCustomPost({
      title: '🫐 Mulberry Trivia Match',
      subredditName: sr.name,
      userGeneratedContent: { text: "" },
      entry: 'default',
    });
    context.ui.showToast('Created!');
  },
});

// @ts-ignore
Devvit.addHttpHandler(app);

export default Devvit.configure({
  redditAPI: true, redis: true, realtime: true, http: true,
});
