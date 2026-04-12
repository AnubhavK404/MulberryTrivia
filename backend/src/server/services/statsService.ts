import { RedisClient } from '@devvit/public-api';
import { REDIS_KEYS } from '../../shared/constants.js';
import { AppStats } from '../../shared/types.js';

export class StatsService {
  constructor(private redis: RedisClient) {}

  async incrementOnlineCount(): Promise<void> {
    await this.redis.incrBy(REDIS_KEYS.ONLINE_COUNT, 1);
  }

  async decrementOnlineCount(): Promise<void> {
    await this.redis.incrBy(REDIS_KEYS.ONLINE_COUNT, -1);
  }

  async incrementActiveMatches(): Promise<void> {
    await this.redis.incrBy(REDIS_KEYS.ACTIVE_MATCH_COUNT, 1);
  }

  async decrementActiveMatches(): Promise<void> {
    // Guard against going below 0
    const current = await this.redis.get(REDIS_KEYS.ACTIVE_MATCH_COUNT);
    const count = parseInt(current ?? '0', 10);
    if (count > 0) {
      await this.redis.incrBy(REDIS_KEYS.ACTIVE_MATCH_COUNT, -1);
    }
  }

  async getStats(): Promise<AppStats> {
    const [online, active, waiting] = await Promise.all([
      this.redis.get(REDIS_KEYS.ONLINE_COUNT),
      this.redis.get(REDIS_KEYS.ACTIVE_MATCH_COUNT),
      this.redis.zCard(REDIS_KEYS.WAITING_MATCHES),
    ]);

    return {
      onlineCount: parseInt(online ?? '0', 10),
      playingCount: parseInt(active ?? '0', 10) * 2, // 2 players per active match
      waitingCount: waiting ?? 0,
    };
  }
}
