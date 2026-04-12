import { Redis } from '@upstash/redis';
import { MatchState } from '../shared/types';

const redis = Redis.fromEnv();

export class MatchService {
  private prefix = 'mulberry:match:';

  async getMatch(id: string): Promise<MatchState | null> {
    return await redis.get<MatchState>(this.prefix + id);
  }

  async saveMatch(match: MatchState): Promise<void> {
    // Matches expire after 2 hours to keep Redis clean
    await redis.set(this.prefix + match.id, match, { ex: 7200 });
  }

  async deleteMatch(id: string): Promise<void> {
    await redis.del(this.prefix + id);
  }

  async listPublicMatches(): Promise<MatchState[]> {
    // For a real production app, you'd maintain a separate set of IDs for public matches
    // But for a simple demo, we can use SCAN (though not ideal for high scale)
    const keys = await redis.keys(this.prefix + '*');
    if (keys.length === 0) return [];
    
    // Potentially slow if many matches exist
    const matches = await redis.mget<MatchState[]>(...keys);
    return matches.filter((m: MatchState | null) => m && m.isPublic && m.status === 'waiting') as MatchState[];
  }

  async emitRealtimeEvent(matchId: string, event: any): Promise<void> {
    // We can use Redis LISTS or PUB/SUB for the polling mechanism
    const key = `mulberry:events:${matchId}`;
    await redis.rpush(key, JSON.stringify(event));
    await redis.expire(key, 300); // Events expire after 5 mins
  }

  async getRealtimeEvents(matchId: string): Promise<any[]> {
    const key = `mulberry:events:${matchId}`;
    const data = await redis.lrange(key, 0, -1);
    return data.map((d: any) => (typeof d === 'string' ? JSON.parse(d) : d));
  }
}

export const matchService = new MatchService();
