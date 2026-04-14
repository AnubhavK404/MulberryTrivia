import { RedisClient } from '@devvit/public-api';
import { REDIS_KEYS } from '../../shared/constants.js';

export async function rateLimit(
  redis: RedisClient,
  userId: string,
  action: string,
  limit: number,
  windowSeconds: number
): Promise<{ success: boolean; remaining: number }> {
  // Devvit Redis doesn't support EXPIRE. Use time-bucketed keys for automatic window resets.
  const bucket = Math.floor(Date.now() / (windowSeconds * 1000));
  const key = `${REDIS_KEYS.RATE_LIMIT(userId, action)}:${bucket}`;
  
  const current = await redis.incrBy(key, 1);
  
  // Set a long expiration on the first hit to keep Redis clean (1 hour)
  if (current === 1) {
    await redis.set(key, current.toString(), { expiration: new Date(Date.now() + 3600 * 1000) });
  }

  if (current > limit) {
    return { success: false, remaining: 0 };
  }

  return { success: true, remaining: limit - current };
}
