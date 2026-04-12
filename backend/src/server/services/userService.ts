import { RedisClient } from '@devvit/public-api';

interface UserProfile {
  username: string;
  avatar: string | null;
  lastSeen: number;
  totalGames: number;
}

export class UserService {
  constructor(private redis: RedisClient) {}

  private key(userId: string) {
    return `user:${userId}`;
  }

  async syncUser(userId: string, username: string, avatar: string | null): Promise<void> {
    const key = this.key(userId);
    const existing = await this.redis.get(key);
    
    if (!existing) {
      // New signup!
      await this.redis.incrBy('stats:total_signups', 1);
    }

    const profile: UserProfile = existing 
      ? JSON.parse(existing) 
      : { username, avatar, lastSeen: Date.now(), totalGames: 0 };

    // Update fields that might change
    profile.username = username;
    profile.avatar = avatar;
    profile.lastSeen = Date.now();

    await this.redis.set(key, JSON.stringify(profile));
  }

  async getUser(userId: string): Promise<UserProfile | null> {
    const data = await this.redis.get(this.key(userId));
    return data ? JSON.parse(data) : null;
  }

  async incrementGameCount(userId: string): Promise<void> {
    const profile = await this.getUser(userId);
    if (profile) {
      profile.totalGames += 1;
      await this.redis.set(this.key(userId), JSON.stringify(profile));
    }
  }
}
