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
  
  const current = await redis.get(key);
  const count = current ? parseInt(current) : 0;

  if (count >= limit) {
    return { success: false, remaining: 0 };
  }

  // Increment and set expiry if new
  const nextCount = count + 1;
  await redis.set(key, nextCount.toString(), {
    expiration: new Date(Date.now() + (windowSeconds * 1000))
  });

  return { success: true, remaining: limit - nextCount };
}
