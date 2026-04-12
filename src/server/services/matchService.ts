import { RedisClient } from '@devvit/public-api';
import { MatchState, Difficulty } from '../../shared/types.js';
import { REDIS_KEYS, MATCH_CONFIG } from '../../shared/constants.js';

export class MatchService {
  constructor(private redis: RedisClient) {}

  private log(action: string, matchId: string, playerId: string, details?: object) {
    console.log(JSON.stringify({ action, matchId, playerId, timestamp: Date.now(), ...details }));
  }

  async createMatch(
    hostId: string,
    hostUsername: string,
    hostAvatar: string | null,
    difficulty: Difficulty,
    isPublic: boolean,
    initialQuestions: string[] = [],
    isAi = false
  ): Promise<MatchState> {
    // Generate a unique 4-digit code
    let matchId = '';
    for (let attempt = 0; attempt < 10; attempt++) {
      const candidate = Math.floor(1000 + Math.random() * 9000).toString();
      const existing = await this.redis.get(REDIS_KEYS.MATCH(candidate));
      if (!existing) { matchId = candidate; break; }
    }
    if (!matchId) matchId = Date.now().toString().slice(-4); // Last-resort fallback

    const now = Date.now();
    const match: MatchState = {
      id: matchId,
      hostId,
      guestId: isAi ? 'ai-bot' : null,
      hostUsername,
      guestUsername: isAi ? 'Mulberry AI' : null,
      hostAvatar,
      guestAvatar: isAi ? 'https://www.redditstatic.com/desktop2x/img/favicon/apple-icon-120x120.png' : null,
      status: isAi ? 'countdown' : 'waiting',
      round: 1,
      maxRounds: MATCH_CONFIG.MAX_ROUNDS,
      scores: { host: 0, guest: 0 },
      difficulty,
      currentQuestionId: null,
      usedQuestionIds: initialQuestions,
      roundStartTime: null,
      answers: {},
      isPublic: isAi ? false : isPublic,
      isAi: !!isAi,
      createdAt: now,
      expiresAt: now + MATCH_CONFIG.MATCH_EXPIRY_S * 1000,
      timingLogs: {},
    };

    await this.redis.set(REDIS_KEYS.MATCH(matchId), JSON.stringify(match), {
      expiration: new Date(match.expiresAt),
    });

    if (isPublic) {
      await (this.redis as any).zAdd(REDIS_KEYS.WAITING_MATCHES, { member: matchId, score: now });
    }

    this.log('create_match', matchId, hostId, { difficulty, isPublic });
    return match;
  }

  async getMatch(matchId: string): Promise<MatchState | null> {
    const data = await this.redis.get(REDIS_KEYS.MATCH(matchId));
    return data ? JSON.parse(data) : null;
  }

  async saveMatch(match: MatchState, forceExpiry?: number): Promise<void> {
    const expiryTime = forceExpiry ?? Date.now() + MATCH_CONFIG.MATCH_EXPIRY_S * 1000;
    match.expiresAt = expiryTime;
    await this.redis.set(REDIS_KEYS.MATCH(match.id), JSON.stringify(match), {
      expiration: new Date(expiryTime),
    });
  }

  /**
   * Join a match with soft locking to mitigate race conditions.
   * Uses a short-lived Redis key as a mutex before performing the read-modify-write.
   */
  async joinMatch(
    matchId: string,
    guestId: string,
    guestUsername: string,
    guestAvatar: string | null
  ): Promise<{ match?: MatchState; error?: string }> {
    const lockKey = `lock:join:${matchId}`;
    // Acquire an atomic lock using nx: true
    // This prevents race conditions where two players join the same slot simultaneously
    const acquired = await this.redis.set(lockKey, guestId, {
      expiration: new Date(Date.now() + 5000), // 5 second lock
      nx: true,
    });

    if (acquired === undefined || acquired === null) {
      this.log('join_lock_busy', matchId, guestId);
      return { error: 'Another player is joining. Please try again in a moment.' };
    }

    try {
      const match = await this.getMatch(matchId);

      if (!match) {
        this.log('join_not_found', matchId, guestId);
        return { error: 'Match not found. Check your code and try again.' };
      }
      if (match.hostId === guestId) {
        return { error: 'You created this match.' };
      }
      if (match.guestId) {
        return { error: 'This match is already full.' };
      }
      if (match.status !== 'waiting') {
        return { error: 'This match has already started.' };
      }

      match.guestId = guestId;
      match.guestUsername = guestUsername;
      match.guestAvatar = guestAvatar;
      match.status = 'countdown';

      await this.saveMatch(match);
      // Remove from public waiting list
      await (this.redis as any).zRem(REDIS_KEYS.WAITING_MATCHES, [matchId]);

      this.log('join_match', matchId, guestId);
      return { match };
    } finally {
      // Always release the lock
      await this.redis.del(lockKey);
    }
  }

  async listWaitingMatches(): Promise<object[]> {
    const ids = (await this.redis.zRange(REDIS_KEYS.WAITING_MATCHES, 0, -1)) as any[];
    const matches: object[] = [];
    for (const entry of ids) {
      const matchId = typeof entry === 'string' ? entry : entry.member;
      const match = await this.getMatch(matchId);
      if (match && match.status === 'waiting') {
        matches.push({
          id: match.id,
          hostUsername: match.hostUsername,
          difficulty: match.difficulty,
          status: match.status,
        });
      }
    }
    return matches;
  }
}
