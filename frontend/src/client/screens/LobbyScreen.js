import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { MatchCodeBox } from '../components/MatchCodeBox';
export const LobbyScreen = () => {
    const { match, startRound, loading, error, userId, resetGame } = useGameStore();
    if (!match)
        return null;
    const isHost = match.hostId === userId;
    const guestJoined = match.guestId !== null;
    const easing = [0.22, 1, 0.36, 1];
    const fadeUp = (delay = 0) => ({
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5, delay, ease: easing },
    });
    return (Devvit.createElement("div", { className: "flex flex-col min-h-screen bg-spotify-950 relative" },
        Devvit.createElement("div", { className: "relative z-10 flex-1 flex flex-col items-center justify-between p-8 py-12" },
            Devvit.createElement(motion.div, { ...fadeUp(0), className: "text-center space-y-2" },
                Devvit.createElement("div", { className: "text-[9px] uppercase tracking-[0.4em] text-spotify-gray font-bold" },
                    match.difficulty,
                    " difficulty"),
                Devvit.createElement("h2", { className: "text-2xl font-black text-spotify-cream" }, guestJoined ? 'Ready to Play!' : 'Waiting for Opponent'),
                Devvit.createElement("p", { className: "text-sm text-spotify-gray" }, guestJoined
                    ? 'Both players are in the room'
                    : isHost
                        ? 'Share the code below'
                        : 'Host will start the game soon')),
            Devvit.createElement(motion.div, { ...fadeUp(0.1), className: "flex flex-col gap-5 w-full max-w-xs items-center" },
                Devvit.createElement("div", { className: `w-full flex items-center gap-3 p-4 rounded-2xl border transition-all duration-500 ${guestJoined ? 'bg-spotify-gold/10 border-spotify-gold/30' : 'bg-spotify-900 border-spotify-800'}` },
                    Devvit.createElement("div", { className: `w-12 h-12 flex-shrink-0 rounded-full overflow-hidden border-2 ${guestJoined ? 'border-spotify-gold' : 'border-spotify-800'}` }, match.hostAvatar ? (Devvit.createElement("img", { src: match.hostAvatar, alt: match.hostUsername ?? 'Host', className: "w-full h-full object-cover" })) : (Devvit.createElement("div", { className: "w-full h-full bg-spotify-800 flex items-center justify-center text-sm font-bold text-spotify-gold" }, match.hostUsername?.[0]?.toUpperCase() ?? 'H'))),
                    Devvit.createElement("div", { className: "flex-1 min-w-0" },
                        Devvit.createElement("div", { className: "text-[10px] text-spotify-gray uppercase tracking-wider" }, "Host"),
                        Devvit.createElement("div", { className: "text-sm font-semibold text-spotify-cream truncate" }, match.hostUsername ?? 'Player')),
                    Devvit.createElement("div", { className: "text-xs font-bold text-spotify-gold" }, "\u2713")),
                Devvit.createElement("div", { className: "flex items-center gap-3 w-full" },
                    Devvit.createElement("div", { className: "flex-1 h-px bg-spotify-800" }),
                    Devvit.createElement("div", { className: `text-sm font-black transition-colors duration-500 ${guestJoined ? 'text-spotify-gold' : 'text-spotify-gray/30'}` }, "VS"),
                    Devvit.createElement("div", { className: "flex-1 h-px bg-spotify-800" })),
                Devvit.createElement(AnimatePresence, { mode: "wait" }, guestJoined ? (Devvit.createElement(motion.div, { key: "guest", initial: { opacity: 0, scale: 0.9 }, animate: { opacity: 1, scale: 1 }, transition: { type: 'spring', stiffness: 300, damping: 22 }, className: "w-full flex items-center gap-3 p-4 rounded-2xl bg-spotify-gold/10 border border-spotify-gold/30" },
                    Devvit.createElement("div", { className: "w-12 h-12 flex-shrink-0 rounded-full overflow-hidden border-2 border-spotify-gold" }, match.guestAvatar ? (Devvit.createElement("img", { src: match.guestAvatar, alt: match.guestUsername ?? 'Guest', className: "w-full h-full object-cover" })) : (Devvit.createElement("div", { className: "w-full h-full bg-spotify-800 flex items-center justify-center text-sm font-bold text-spotify-gold" }, match.guestUsername?.[0]?.toUpperCase() ?? 'G'))),
                    Devvit.createElement("div", { className: "flex-1 min-w-0" },
                        Devvit.createElement("div", { className: "text-[10px] text-spotify-gray uppercase tracking-wider" }, "Guest"),
                        Devvit.createElement("div", { className: "text-sm font-semibold text-spotify-cream truncate" }, match.guestUsername ?? 'Player')),
                    Devvit.createElement("div", { className: "text-xs font-bold text-spotify-gold" }, "\u2713"))) : (Devvit.createElement(motion.div, { key: "waiting", initial: { opacity: 0 }, animate: { opacity: 1 }, className: "w-full flex items-center gap-3 p-4 rounded-2xl bg-spotify-950 border-2 border-dashed border-mulberry-700/40" },
                    Devvit.createElement("div", { className: "w-12 h-12 flex-shrink-0 rounded-full border-2 border-dashed border-mulberry-600/40 flex items-center justify-center" },
                        Devvit.createElement(motion.div, { animate: { opacity: [0.3, 1, 0.3] }, transition: { duration: 1.5, repeat: Infinity }, className: "text-xl text-mulberry-400" }, "?")),
                    Devvit.createElement("div", { className: "flex-1" },
                        Devvit.createElement("div", { className: "text-[10px] text-spotify-gray uppercase tracking-wider" }, "Guest"),
                        Devvit.createElement(motion.div, { animate: { opacity: [0.4, 0.8, 0.4] }, transition: { duration: 1.5, repeat: Infinity }, className: "text-sm text-spotify-gray/50 font-medium" }, "Waiting...")))))),
            Devvit.createElement(motion.div, { ...fadeUp(0.2), className: "w-full max-w-xs space-y-4" },
                error && (Devvit.createElement("div", { className: "p-3 bg-red-900/20 border border-red-800/60 rounded-xl text-red-400 text-xs text-center" }, error)),
                isHost && !guestJoined && Devvit.createElement(MatchCodeBox, { code: match.id }),
                guestJoined && (Devvit.createElement("div", { className: "flex flex-col items-center gap-3 py-2" },
                    Devvit.createElement(motion.div, { animate: { rotate: 360 }, transition: { duration: 1.5, repeat: Infinity, ease: 'linear' }, className: "w-7 h-7 border-4 border-spotify-gold/20 border-t-spotify-gold rounded-full" }),
                    Devvit.createElement("div", { className: "text-[9px] uppercase tracking-[0.25em] text-spotify-gold font-bold" }, "Game Starting..."),
                    isHost && (Devvit.createElement("button", { id: "force-start-btn", onClick: () => startRound(), disabled: loading, className: "text-[9px] text-spotify-gray/50 underline underline-offset-4 hover:text-spotify-gray transition-colors" }, "Force start")))),
                Devvit.createElement("button", { onClick: resetGame, className: "w-full py-3 text-spotify-gray text-sm hover:text-mulberry-300 transition-colors" }, "Leave Match")))));
};
