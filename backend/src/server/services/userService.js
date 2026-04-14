export class UserService {
    constructor(redis) {
        Object.defineProperty(this, "redis", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: redis
        });
    }
    key(userId) {
        return `user:${userId}`;
    }
    async syncUser(userId, username, avatar) {
        const key = this.key(userId);
        const existing = await this.redis.get(key);
        if (!existing) {
            // New signup!
            await this.redis.incrBy('stats:total_signups', 1);
        }
        const profile = existing
            ? JSON.parse(existing)
            : { username, avatar, lastSeen: Date.now(), totalGames: 0 };
        // Update fields that might change
        profile.username = username;
        profile.avatar = avatar;
        profile.lastSeen = Date.now();
        await this.redis.set(key, JSON.stringify(profile));
    }
    async getUser(userId) {
        const data = await this.redis.get(this.key(userId));
        return data ? JSON.parse(data) : null;
    }
    async incrementGameCount(userId) {
        const profile = await this.getUser(userId);
        if (profile) {
            profile.totalGames += 1;
            await this.redis.set(this.key(userId), JSON.stringify(profile));
        }
    }
}
