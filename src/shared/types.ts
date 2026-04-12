export type Difficulty = 'easy' | 'medium' | 'hard';
export type MatchStatus = 'waiting' | 'countdown' | 'playing' | 'finished';

/** Discriminated result type for each round */
export type RoundResultType = 'CORRECT' | 'FASTEST' | 'DRAW' | 'DRAW_NONE';

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  category: string;
}

export interface MatchState {
  id: string;
  hostId: string;
  guestId: string | null;
  hostUsername: string;
  guestUsername: string | null;
  hostAvatar: string | null;
  guestAvatar: string | null;
  status: MatchStatus;
  round: number;
  maxRounds: number;
  scores: {
    host: number;
    guest: number;
  };
  difficulty: Difficulty;
  currentQuestionId: string | null;
  usedQuestionIds: string[];
  roundStartTime: number | null;
  answers: {
    [round: number]: {
      [playerId: string]: number;
    };
  };
  isPublic: boolean;
  isAi: boolean;
  createdAt: number;
  expiresAt: number;
  // Timing logs for competitive tracking
  timingLogs?: {
    [round: number]: {
      [playerId: string]: number; // elapsed time in ms
    };
  };
}

export interface AppStats {
  onlineCount: number;
  playingCount: number;
  waitingCount: number;
}

export type RealtimeEvent =
  | { type: 'PLAYER_JOINED'; payload: { match: MatchState } }
  | { type: 'COUNTDOWN_STARTED'; payload: { startTime: number } }
  | { type: 'ROUND_STARTED'; payload: { question: Omit<Question, 'correctIndex'>; round: number; match?: MatchState } }
  | { type: 'ROUND_RESULT'; payload: { winnerId: string | null; resultType: RoundResultType; correctAnswerIndex: number; correctAnswerText: string; scores: { host: number; guest: number }; match: MatchState; question: Question } }
  | { type: 'MATCH_FINISHED'; payload: { winnerId: string | null; finalScores: { host: number; guest: number } } }
  | { type: 'PLAYER_DISCONNECTED'; payload: { playerId: string } }
  | { type: 'PLAYER_RECONNECTED'; payload: { playerId: string } }
  | { type: 'STATS_UPDATE'; payload: AppStats }
  | { type: 'ANSWER_SUBMITTED'; payload: { playerId: string; username: string } }
  | { type: 'REMATCH_STARTED'; payload: { match: MatchState } }
  | { type: 'MATCH_CLOSED'; payload: { reason: string } };
