import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { PlayerCard } from '../components/PlayerCard';
import { TopStatusBar } from '../components/TopStatusBar';
export const RoundResultScreen = () => {
    const { match, lastRoundResult, startRound, loading, userId } = useGameStore();
    if (!match || !lastRoundResult)
        return null;
    const { resultType } = lastRoundResult;
    const isWinner = lastRoundResult.winnerId === userId;
    const isDraw = resultType === 'DRAW' || resultType === 'DRAW_NONE';
    const isHostWinner = lastRoundResult.winnerId === match.hostId;
    const isGuestWinner = lastRoundResult.winnerId === match.guestId;
    const isHost = match.hostId === userId;
    useEffect(() => {
        // Only the host triggers the next round to avoid race conditions.
        if (!isHost || match.status === 'finished')
            return;
        const timer = setTimeout(() => {
            startRound();
        }, 3000);
        return () => clearTimeout(timer);
    }, [isHost, match.status, startRound]);
    // Pull response times from the previous round (round just decremented after submit)
    const prevRound = match.round - 1;
    const timing = match.timingLogs?.[prevRound];
    const hostTime = timing?.[match.hostId];
    const guestTime = timing?.[match.guestId ?? ''];
    // Context-aware labels based on the discriminated result type
    const getResultLabel = () => {
        switch (resultType) {
            case 'DRAW_NONE': return 'Both Wrong';
            case 'DRAW': return 'Dead Heat';
            case 'FASTEST': return isWinner ? 'Speed Wins!' : 'Too Slow';
            case 'CORRECT': return isWinner ? 'You Got It!' : 'Opponent Correct';
            default: return 'Round Over';
        }
    };
    const getResultSub = () => {
        switch (resultType) {
            case 'DRAW_NONE': return 'Neither player answered correctly';
            case 'DRAW': return 'Both correct at the same time!';
            case 'FASTEST': {
                const winnerName = isHostWinner ? match.hostUsername : (match.guestUsername ?? 'Guest');
                return `${winnerName} answered faster`;
            }
            case 'CORRECT': {
                const winnerName = isHostWinner ? match.hostUsername : (match.guestUsername ?? 'Guest');
                return `Only ${winnerName} got it right`;
            }
            default: return '';
        }
    };
    const resultLabel = getResultLabel();
    const resultSub = getResultSub();
    const youColor = '#a855f7'; // Tumblr Purple
    const opponentColor = '#fb7185'; // Rosy Red
    // Dynamic backgrounds based on round number to keep it fresh
    const bgGradients = [
        'bg-[radial-gradient(circle_at_top,_#064e3b_0%,_#121212_100%)]', // Deep Emerald
        'bg-[radial-gradient(circle_at_top,_#1e1b4b_0%,_#121212_100%)]', // Midnight Indigo
        'bg-[radial-gradient(circle_at_top,_#450a0a_0%,_#121212_100%)]', // Wine Red
        'bg-[radial-gradient(circle_at_top,_#3f2001_0%,_#121212_100%)]', // Burnt Umber
        'bg-[radial-gradient(circle_at_top,_#2e1065_0%,_#121212_100%)]', // Royal Purple
    ];
    const currentBg = bgGradients[match.round % bgGradients.length];
    return (Devvit.createElement("div", { className: `flex flex-col min-h-screen transition-all duration-1000 ${currentBg}` },
        Devvit.createElement(TopStatusBar, null),
        Devvit.createElement("div", { className: "flex-1 flex flex-col items-center justify-between p-8 py-12" },
            Devvit.createElement("div", { className: "text-center space-y-6" },
                Devvit.createElement(motion.div, { initial: { opacity: 0, scale: 0.8 }, animate: { opacity: 1, scale: 1 }, className: `inline-block px-4 py-1.5 rounded-full text-[10px] uppercase tracking-[0.4em] font-black border backdrop-blur-md ${isDraw ? 'bg-white/5 border-white/10 text-white/30' :
                        isWinner ? 'bg-purple-500/10 border-purple-500/30 text-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.2)]' :
                            'bg-red-500/10 border-red-500/30 text-red-400 shadow-[0_0_20px_rgba(244,63,94,0.2)]'}` }, isDraw ? 'No Points' : isWinner ? 'Round Captured' : 'Point Lost'),
                Devvit.createElement(motion.div, { initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.2, type: 'spring', stiffness: 200 }, className: "space-y-4" },
                    Devvit.createElement("h2", { className: `text-6xl sm:text-7xl font-black tracking-tighter leading-none break-words ${isDraw ? 'text-white/20' : 'text-white drop-shadow-2xl'}` }, resultLabel.split(' ').map((word, i) => (Devvit.createElement("span", { key: i, className: "block last:text-spotify-gold" }, word)))),
                    Devvit.createElement("p", { className: "text-[11px] text-spotify-gray uppercase tracking-[0.3em] font-medium opacity-50" }, resultSub))),
            Devvit.createElement("div", { className: "flex flex-col gap-6 w-full max-w-sm" },
                Devvit.createElement("div", { className: "space-y-1" },
                    Devvit.createElement(PlayerCard, { username: match.hostUsername, avatar: match.hostAvatar, score: lastRoundResult.scores.host, isHost: true, isActive: isHostWinner, nameColor: isHost ? youColor : opponentColor }),
                    hostTime !== undefined && (Devvit.createElement("div", { className: "text-[9px] text-right text-spotify-gold/30 italic pr-4" },
                        "Responded in ",
                        (hostTime / 1000).toFixed(2),
                        "s"))),
                Devvit.createElement("div", { className: "flex flex-col items-center -my-2" },
                    Devvit.createElement("div", { className: "text-spotify-gold italic text-2xl font-black tracking-tighter leading-none mb-1 drop-shadow-[0_0_8px_rgba(29,185,84,0.3)]" }, "VS")),
                Devvit.createElement("div", { className: "space-y-1" },
                    Devvit.createElement(PlayerCard, { username: match.guestUsername ?? 'Guest', avatar: match.guestAvatar, score: lastRoundResult.scores.guest, isHost: false, isActive: isGuestWinner, reversed: true, nameColor: !isHost ? youColor : opponentColor }),
                    guestTime !== undefined && (Devvit.createElement("div", { className: "text-[9px] text-left text-spotify-gold/30 italic pl-4" },
                        "Responded in ",
                        (guestTime / 1000).toFixed(2),
                        "s")))),
            Devvit.createElement("div", { className: "text-[10px] uppercase tracking-[0.4em] text-spotify-cream/10 font-black" },
                "Round ",
                Math.min(prevRound, match.maxRounds || 15),
                " / ",
                match.maxRounds || 15),
            Devvit.createElement("div", { className: "w-full max-w-xs pt-4" },
                Devvit.createElement("div", { className: "w-full py-5 bg-spotify-900/40 border border-white/5 rounded-3xl text-center backdrop-blur-md" }, loading ? (Devvit.createElement("span", { className: "flex items-center justify-center gap-2 text-spotify-gold text-xs font-bold uppercase tracking-[0.25em]" },
                    Devvit.createElement("span", { className: "w-4 h-4 border-2 border-spotify-gold/30 border-t-spotify-gold rounded-full animate-spin" }),
                    "Next...")) : (Devvit.createElement("p", { className: "text-spotify-gold/20 text-[9px] font-black uppercase tracking-[0.4em] animate-pulse" }, "Continuing Shortly")))))));
};
