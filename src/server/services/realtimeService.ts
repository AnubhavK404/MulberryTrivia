import type { Devvit } from '@devvit/public-api';
import { RealtimeEvent } from '../../shared/types.js';
import { REALTIME_CHANNELS } from '../../shared/constants.js';

type RealtimeClient = Devvit.Context['realtime'];

export class RealtimeService {
  constructor(private realtime: RealtimeClient) {}

  async sendToMatch(matchId: string, event: RealtimeEvent): Promise<void> {
    await this.realtime.send(REALTIME_CHANNELS.MATCH(matchId), event as any);
  }

  async sendGlobalStats(event: RealtimeEvent): Promise<void> {
    await this.realtime.send(REALTIME_CHANNELS.GLOBAL_STATS, event as any);
  }
}
