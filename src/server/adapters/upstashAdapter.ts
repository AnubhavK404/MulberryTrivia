import { Redis } from '@upstash/redis';

/**
 * A shim that implements Devvit's RedisClient interface using Upstash Redis.
 * This allows us to use our existing MatchService on Vercel/Internet.
 */
export class UpstashRedisAdapter {
  private client: Redis;

  constructor() {
    this.client = Redis.fromEnv();
  }

  async get(key: string): Promise<string | undefined> {
    const val = await this.client.get(key);
    return val === null ? undefined : typeof val === 'string' ? val : JSON.stringify(val);
  }

  async set(key: string, value: string, options?: { expiration?: Date; nx?: boolean }): Promise<string | undefined> {
    const params: any = {};
    if (options?.expiration) {
      params.exat = Math.floor(options.expiration.getTime() / 1000);
    }
    if (options?.nx) {
      params.nx = true;
    }
    return await this.client.set(key, value, params) as string | undefined;
  }

  async del(key: string | string[]): Promise<number> {
    return await this.client.del(...(Array.isArray(key) ? key : [key]));
  }

  async zAdd(key: string, member: { member: string, score: number }): Promise<number> {
    const res = await this.client.zadd(key, { score: member.score, member: member.member });
    return res ?? 0;
  }

  async zRem(key: string, members: string[]): Promise<number> {
    return await this.client.zrem(key, ...members);
  }

  async zRange(key: string, start: number, stop: number): Promise<any[]> {
    return await this.client.zrange(key, start, stop);
  }
}
