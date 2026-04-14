import { motion } from 'framer-motion';
export const ArenaScreen = () => {
    return (Devvit.createElement("div", { className: "flex-1 flex flex-col p-6 items-center justify-center text-center space-y-6" },
        Devvit.createElement(motion.div, { initial: { opacity: 0, scale: 0.9 }, animate: { opacity: 1, scale: 1 }, className: "w-16 h-16 bg-spotify-gold/10 rounded-full flex items-center justify-center border border-spotify-gold/20" },
            Devvit.createElement("svg", { className: "w-8 h-8 text-spotify-gold", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor" },
                Devvit.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M13 10V3L4 14h7v7l9-11h-7z" }))),
        Devvit.createElement("div", { className: "space-y-2" },
            Devvit.createElement("h2", { className: "text-2xl font-black text-spotify-cream" }, "Multiplayer Arena"),
            Devvit.createElement("p", { className: "text-sm text-spotify-gray max-w-[240px] leading-relaxed" }, "High-stakes global matchmaking and competitive tournaments are currently under development.")),
        Devvit.createElement("button", { className: "px-6 py-2 rounded-full border border-white/10 text-xs font-bold uppercase tracking-widest text-spotify-gray opacity-50 cursor-not-allowed" }, "Under Development")));
};
