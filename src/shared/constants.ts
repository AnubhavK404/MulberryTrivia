export const MATCH_CONFIG = {
  MAX_ROUNDS: 10,
  WINS_NEEDED: 3,
  ROUND_TIMER_S: 10,
  RESULT_DISPLAY_MS: 1500,
  COUNTDOWN_S: 3,
  MATCH_EXPIRY_S: 600, // 10 minutes of inactivity
  FINISHED_EXPIRY_S: 300, // 5 minutes after finishing
  RECONNECT_WINDOW_S: 30,
};

export const REDIS_KEYS = {
  MATCH: (id: string) => `match:${id}`,
  WAITING_MATCHES: 'waiting_matches',
  ONLINE_COUNT: 'online_count',
  ACTIVE_MATCH_COUNT: 'active_match_count',
  USER_PRESENCE: (id: string) => `presence:${id}`,
  RATE_LIMIT: (userId: string, action: string) => `rate_limit:${userId}:${action}`,
};

export const REALTIME_CHANNELS = {
  MATCH: (id: string) => `trivia-${id}`,
  GLOBAL_STATS: 'global-stats',
};
