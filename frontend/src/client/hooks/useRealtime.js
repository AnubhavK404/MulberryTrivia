import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';
import { REALTIME_CHANNELS, MATCH_CONFIG } from '../../shared/constants';
export function useRealtime(matchId) {
    const { setMatch, setQuestion, setCountdown, setRoundResult, setStats, setError, match, userId, } = useGameStore();
    // Keep a stable ref to match to avoid restarting the loop on every state tick
    const matchRef = useRef(match);
    useEffect(() => { matchRef.current = match; }, [match]);
    // ── Primary: Realtime event subscription ─────────────────────────────────
    useEffect(() => {
        if (!matchId)
            return;
        const handleEvent = (event) => {
            const current = matchRef.current;
            switch (event.type) {
                case 'PLAYER_JOINED':
                    setMatch(event.payload.match);
                    break;
                case 'COUNTDOWN_STARTED':
                    setCountdown(MATCH_CONFIG.COUNTDOWN_S);
                    break;
                case 'ROUND_STARTED':
                    setQuestion(event.payload.question);
                    if (event.payload.match)
                        setMatch(event.payload.match);
                    setCountdown(null);
                    break;
                case 'ANSWER_SUBMITTED':
                    if (current) {
                        const answers = current.answers || {};
                        if (!answers[current.round])
                            answers[current.round] = {};
                        answers[current.round][event.payload.playerId] = 0; // dummy value to signify submission
                        setMatch({ ...current, answers });
                    }
                    break;
                case 'ROUND_RESULT':
                    setRoundResult(event.payload);
                    if (event.payload.match) {
                        setMatch(event.payload.match);
                    }
                    break;
                case 'MATCH_FINISHED':
                    if (current) {
                        setMatch({
                            ...current,
                            status: 'finished',
                            scores: event.payload.finalScores,
                        });
                    }
                    break;
                case 'REMATCH_STARTED':
                    // Reset all game-phase client state and apply the fresh match
                    setRoundResult(null);
                    setQuestion(null);
                    setMatch(event.payload.match);
                    break;
                case 'MATCH_CLOSED':
                    setMatch(null);
                    setQuestion(null);
                    setRoundResult(null);
                    setError('Match closed: Opponent left the room.');
                    break;
                case 'STATS_UPDATE':
                    setStats(event.payload);
                    break;
            }
        };
        const channel = REALTIME_CHANNELS.MATCH(matchId);
        // ── Production: use Devvit's injected realtime connector ───────────────
        if (window.devvit?.connectRealtime) {
            const cleanup = window.devvit.connectRealtime(channel, handleEvent);
            return cleanup;
        }
        // ── Local Dev: long-polling with AbortController ────────────────────────
        // AbortController provides a clean, race-condition-free cancellation mechanism.
        const controller = new AbortController();
        const poll = async () => {
            while (!controller.signal.aborted) {
                try {
                    const res = await fetch(`/api/realtime/poll?channel=${encodeURIComponent(channel)}`, {
                        signal: controller.signal,
                        headers: { 'X-Local-User-ID': userId },
                    });
                    if (!res.ok) {
                        await sleep(2000);
                        continue;
                    }
                    const { events } = await res.json();
                    if (Array.isArray(events) && events.length > 0 && !controller.signal.aborted) {
                        events.forEach(handleEvent);
                    }
                }
                catch (err) {
                    // AbortError is expected when cleanup fires — anything else, back off
                    if (err?.name === 'AbortError' || controller.signal.aborted)
                        break;
                    await sleep(2000);
                }
            }
        };
        poll();
        return () => controller.abort();
        // Intentionally omit setter functions (stable Zustand references)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [matchId, userId]);
    // ── Secondary: Periodic state resync for lobby / countdown ───────────────
    // Fills in missed realtime events during the pre-game waiting phase.
    useEffect(() => {
        if (!matchId)
            return;
        const interval = setInterval(() => {
            const { match: m } = useGameStore.getState();
            if (m?.status === 'waiting' || m?.status === 'countdown') {
                useGameStore.getState().fetchMatch(matchId);
            }
        }, 3000);
        return () => clearInterval(interval);
    }, [matchId]);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
