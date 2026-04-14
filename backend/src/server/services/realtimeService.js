import { REALTIME_CHANNELS } from '../../shared/constants.js';
export class RealtimeService {
    constructor(realtime) {
        Object.defineProperty(this, "realtime", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: realtime
        });
    }
    async sendToMatch(matchId, event) {
        await this.realtime.send(REALTIME_CHANNELS.MATCH(matchId), event);
    }
    async sendGlobalStats(event) {
        await this.realtime.send(REALTIME_CHANNELS.GLOBAL_STATS, event);
    }
}
