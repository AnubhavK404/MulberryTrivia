import { RedisClient } from '@devvit/public-api';
import { REDIS_KEYS } from '../../shared/constants.js';

export async function rateLimit(
  redis: RedisClient,
  userId: string,
  action: string,
  limit: number,
  windowSeconds: number
): Promise<{ success: boolean; remaining: number }> {
  const key = REDIS_KEYS.RATE_LIMIT(userId, action);
  
  // Use incrBy for atomic increment
  const current = await redis.incrBy(key, 1);
  
  if (current === 1) {
    // First request in the window, set expiry
    await redis.expire(key, windowSeconds);
  }

  if (current > limit) {
    return { success: false, remaining: 0 };
  }

  return { success: true, remaining: limit - current };
}
