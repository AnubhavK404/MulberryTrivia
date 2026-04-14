export const ScoreIndicator = ({ currentRound, maxRounds }) => {
    return (Devvit.createElement("div", { className: "flex gap-1" }, Array.from({ length: maxRounds }).map((_, i) => (Devvit.createElement("div", { key: i, className: `h-1 w-3 sm:w-6 rounded-full transition-all duration-500 ${i < currentRound ? 'bg-spotify-gold' : 'bg-spotify-800'}` })))));
};
