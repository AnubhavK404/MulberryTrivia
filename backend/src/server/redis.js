import { Redis } from '@upstash/redis';
const redis = Redis.fromEnv();
export class MatchService {
    constructor() {
        Object.defineProperty(this, "prefix", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 'mulberry:match:'
        });
    }
    async getMatch(id) {
        return await redis.get(this.prefix + id);
    }
    async saveMatch(match) {
        // Matches expire after 2 hours to keep Redis clean
        await redis.set(this.prefix + match.id, match, { ex: 7200 });
    }
    async deleteMatch(id) {
        await redis.del(this.prefix + id);
    }
    async listPublicMatches() {
        // For a real production app, you'd maintain a separate set of IDs for public matches
        // But for a simple demo, we can use SCAN (though not ideal for high scale)
        const keys = await redis.keys(this.prefix + '*');
        if (keys.length === 0)
            return [];
        // Potentially slow if many matches exist
        const matches = await redis.mget(...keys);
        return matches.filter((m) => m && m.isPublic && m.status === 'waiting');
    }
    async emitRealtimeEvent(matchId, event) {
        // We can use Redis LISTS or PUB/SUB for the polling mechanism
        const key = `mulberry:events:${matchId}`;
        await redis.rpush(key, JSON.stringify(event));
        await redis.expire(key, 300); // Events expire after 5 mins
    }
    async getRealtimeEvents(matchId) {
        const key = `mulberry:events:${matchId}`;
        const data = await redis.lrange(key, 0, -1);
        return data.map((d) => (typeof d === 'string' ? JSON.parse(d) : d));
    }
}
export const matchService = new MatchService();
