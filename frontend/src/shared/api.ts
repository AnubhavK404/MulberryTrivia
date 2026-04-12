import { MatchState, Difficulty, Question, AppStats, RoundResultType } from './types.js';

export interface ApiResponse<T> {
  error?: boolean;
  message?: string;
  data?: T;
}

// Request Types
export interface CreateMatchRequest {
  difficulty: Difficulty;
  isPublic: boolean;
}

export interface JoinMatchRequest {
  matchId: string;
}

export interface SubmitAnswerRequest {
  matchId: string;
  questionId: string;
  answerIndex: number;
}

export interface StartRoundRequest {
  matchId: string;
}

export interface RematchRequest {
  matchId: string;
}

// Realtime Payload Types
export type RealtimePayload = 
  | { type: 'PLAYER_JOINED'; match: MatchState }
  | { type: 'COUNTDOWN_STARTED'; startTime: number }
  | { type: 'ROUND_STARTED'; question: Omit<Question, 'correctIndex'>; round: number }
  | { type: 'ANSWER_SUBMITTED'; playerId: string; username: string }
  | { type: 'ROUND_RESULT'; winnerId: string | null; resultType: RoundResultType; correctAnswerIndex: number; scores: { host: number; guest: number } }
  | { type: 'MATCH_FINISHED'; winnerId: string | null; finalScores: { host: number; guest: number } }
  | { type: 'REMATCH_STARTED'; match: MatchState }
  | { type: 'STATS_UPDATE'; stats: AppStats };

