import { MatchState, Difficulty, Question, AppStats } from './types.js';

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

// Realtime Payload Types
export type RealtimePayload = 
  | { type: 'PLAYER_JOINED'; match: MatchState }
  | { type: 'COUNTDOWN_STARTED'; startTime: number }
  | { type: 'ROUND_STARTED'; question: Omit<Question, 'correctIndex'>; round: number }
  | { type: 'ANSWER_SUBMITTED'; playerId: string; username: string }
  | { type: 'ROUND_RESULT'; winnerId: string | 'draw'; correctAnswerIndex: number; scores: { host: number; guest: number } }
  | { type: 'MATCH_FINISHED'; winnerId: string | 'draw'; finalScores: { host: number; guest: number } }
  | { type: 'STATS_UPDATE'; stats: AppStats };
