import { Redis } from '@upstash/redis';
/**
 * A shim that implements Devvit's RedisClient interface using Upstash Redis.
 * This allows us to use our existing MatchService on Vercel/Internet.
 */
export class UpstashRedisAdapter {
    constructor() {
        Object.defineProperty(this, "client", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.client = Redis.fromEnv();
    }
    async get(key) {
        const val = await this.client.get(key);
        return val === null ? undefined : typeof val === 'string' ? val : JSON.stringify(val);
    }
    async set(key, value, options) {
        const params = {};
        if (options?.expiration) {
            params.exat = Math.floor(options.expiration.getTime() / 1000);
        }
        if (options?.nx) {
            params.nx = true;
        }
        return await this.client.set(key, value, params);
    }
    async del(key) {
        return await this.client.del(...(Array.isArray(key) ? key : [key]));
    }
    async zAdd(key, member) {
        const res = await this.client.zadd(key, { score: member.score, member: member.member });
        return res ?? 0;
    }
    async zRem(key, members) {
        return await this.client.zrem(key, ...members);
    }
    async zRange(key, start, stop) {
        return await this.client.zrange(key, start, stop);
    }
}
