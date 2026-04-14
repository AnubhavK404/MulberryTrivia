import { Devvit } from '@devvit/public-api';
import { Hono } from 'hono';
import { MatchService } from './services/matchService';
import { QuestionService } from './services/questionService';
import { RealtimeService } from './services/realtimeService';
import { StatsService } from './services/statsService';
import { UserService } from './services/userService';
import { rateLimit } from './services/rateLimiter';
import { resolveRound } from './services/resolveRound';
import { MATCH_CONFIG, REDIS_KEYS } from '../shared/constants';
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
    const context = (c as any).execution;
    const { reddit } = context;
    const subreddit = await reddit.getCurrentSubreddit();
    await (reddit as any).submitCustomPost({
      subredditName: subreddit.name,
      title: "🍇 Mulberry Trivia 1v1 - Join the Match!",
      userGeneratedContent: { text: "" },
      entry: "default",
    });
    return (c as any).json({ success: true, message: "Created!" });
  } catch (error) {
    return (c as any).json({ success: false }, 500);
  }
});

// Server endpoints and handlers
(Devvit as any).addHttpHandler(app);

export default Devvit.configure({
  redditAPI: true, redis: true, realtime: true, http: true,
});
