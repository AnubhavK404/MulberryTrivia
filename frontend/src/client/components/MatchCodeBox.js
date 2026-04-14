export const MatchCodeBox = ({ code }) => {
    const copyToClipboard = () => {
        navigator.clipboard.writeText(code);
        // Simple feedback could be added here
    };
    return (Devvit.createElement("div", { className: "flex flex-col items-center gap-2 p-6 bg-spotify-900/80 rounded-2xl border border-spotify-800 shadow-soft" },
        Devvit.createElement("div", { className: "text-xs uppercase tracking-widest text-spotify-gold/60 font-medium" }, "Match Code"),
        Devvit.createElement("div", { onClick: copyToClipboard, className: "text-4xl font-serif tracking-[0.2em] text-spotify-cream cursor-pointer hover:text-spotify-gold transition-colors duration-300" }, code),
        Devvit.createElement("div", { className: "text-[10px] text-spotify-cream/30 italic" }, "Click to copy")));
};
