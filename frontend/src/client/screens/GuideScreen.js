import { motion } from 'framer-motion';
export const GuideScreen = () => {
    const rules = [
        { title: 'Best of 15', desc: 'First to win 8 rounds takes the match.', accent: 'mulberry' },
        { title: 'Speed Matters', desc: 'If both players are correct, the fastest response wins the point.', accent: 'green' },
        { title: 'Precision Pays', desc: 'Accuracy is key. One wrong move can cost you the match.', accent: 'mulberry' },
        { title: 'Draw Rounds', desc: 'If both players answer wrong or tie on time, no points are given.', accent: 'green' },
        { title: 'Instant Rematch', desc: 'After a match ends, challenge your opponent again instantly with fresh questions.', accent: 'mulberry' },
    ];
    return (Devvit.createElement("div", { className: "flex-1 flex flex-col p-8 pt-12 space-y-8 overflow-y-auto pb-32" },
        Devvit.createElement("div", { className: "space-y-2" },
            Devvit.createElement("h2", { className: "text-3xl font-black text-spotify-cream" }, "How to Play"),
            Devvit.createElement("p", { className: "text-xs text-mulberry-400 uppercase tracking-widest font-bold" }, "The Rules of Engagement")),
        Devvit.createElement("div", { className: "space-y-4" }, rules.map((rule, i) => (Devvit.createElement(motion.div, { initial: { opacity: 0, x: -20 }, animate: { opacity: 1, x: 0 }, transition: { delay: i * 0.08 }, key: i, className: `p-5 rounded-2xl space-y-2 ${rule.accent === 'mulberry'
                ? 'bg-mulberry-950/40 border border-mulberry-800/30'
                : 'bg-white/5 border border-white/5'}` },
            Devvit.createElement("h3", { className: `font-bold text-sm tracking-wide ${rule.accent === 'mulberry' ? 'text-mulberry-400' : 'text-spotify-gold'}` }, rule.title),
            Devvit.createElement("p", { className: "text-xs text-spotify-gray leading-relaxed" }, rule.desc))))),
        Devvit.createElement("div", { className: "p-5 bg-gradient-to-r from-mulberry-950/40 to-spotify-gold/5 border border-mulberry-700/20 rounded-2xl flex items-center gap-4" },
            Devvit.createElement("div", { className: "w-10 h-10 rounded-xl bg-mulberry-500/10 flex items-center justify-center flex-shrink-0" },
                Devvit.createElement("svg", { className: "w-5 h-5 text-mulberry-400", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor" },
                    Devvit.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" }))),
            Devvit.createElement("p", { className: "text-[10px] text-mulberry-300/60 leading-normal" },
                "Built with care by ",
                Devvit.createElement("span", { className: "text-mulberry-400 font-bold" }, "u/anubhavss"),
                ". More game modes and features are on the way."))));
};
