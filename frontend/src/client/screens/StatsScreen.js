import { motion } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
export const StatsScreen = () => {
    const { username } = useGameStore();
    return (Devvit.createElement("div", { className: "flex-1 flex flex-col p-8 pt-12 space-y-8 overflow-y-auto pb-32" },
        Devvit.createElement("div", { className: "flex items-center gap-4" },
            Devvit.createElement("div", { className: "w-16 h-16 rounded-3xl bg-gradient-to-br from-spotify-gold to-yellow-600 flex items-center justify-center text-2xl font-black text-spotify-950 shadow-lg" }, username?.[0]?.toUpperCase() || 'P'),
            Devvit.createElement("div", { className: "space-y-1" },
                Devvit.createElement("h2", { className: "text-2xl font-black text-spotify-cream" }, username || 'Player'),
                Devvit.createElement("p", { className: "text-[10px] text-spotify-gray uppercase tracking-widest font-black opacity-40" }, "Verified Trivia Challenger"))),
        Devvit.createElement("div", { className: "grid grid-cols-2 gap-4" }, [
            { label: 'Total Matches', val: '0' },
            { label: 'Victory Rate', val: '0%' },
            { label: 'Highest Score', val: '0' },
            { label: 'League Rank', val: 'Qualifying' },
        ].map((stat, i) => (Devvit.createElement(motion.div, { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.1 }, key: i, className: "p-4 bg-white/5 border border-white/5 rounded-2xl flex flex-col items-center justify-center space-y-1" },
            Devvit.createElement("span", { className: "text-xl font-black text-spotify-gold" }, stat.val),
            Devvit.createElement("span", { className: "text-[9px] text-spotify-gray uppercase tracking-tighter font-bold" }, stat.label))))),
        Devvit.createElement("div", { className: "p-6 bg-white/5 border border-white/5 rounded-3xl space-y-4" },
            Devvit.createElement("h3", { className: "text-xs font-black uppercase tracking-widest text-spotify-cream/60" }, "Performance Trends"),
            Devvit.createElement("div", { className: "h-24 flex items-end justify-between gap-2 px-2" }, [40, 70, 45, 90, 60, 80, 50].map((h, i) => (Devvit.createElement(motion.div, { initial: { height: 0 }, animate: { height: `${h}%` }, transition: { delay: 0.5 + i * 0.05, type: 'spring' }, key: i, className: "w-full bg-spotify-gold/20 rounded-t-sm" })))),
            Devvit.createElement("div", { className: "text-[9px] text-center text-spotify-gray italic" }, "Statistical records are tracked across your matches."))));
};
