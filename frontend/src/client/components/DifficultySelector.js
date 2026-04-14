export const DifficultySelector = ({ value, onChange }) => {
    const options = [
        { label: 'Easy', value: 'easy', color: 'bg-spotify-blue' },
        { label: 'Medium', value: 'medium', color: 'bg-spotify-gold' },
        { label: 'Hard', value: 'hard', color: 'bg-spotify-burgundy' },
    ];
    return (Devvit.createElement("div", { className: "flex gap-4" }, options.map((opt) => (Devvit.createElement("button", { key: opt.value, onClick: () => onChange(opt.value), className: `flex-1 py-3 px-6 rounded-lg text-sm font-medium transition-all duration-300 border-2 ${value === opt.value ? `${opt.color} border-spotify-cream/20 text-spotify-cream shadow-glow scale-105` : 'bg-spotify-900/50 border-spotify-800 text-spotify-cream/40 hover:border-spotify-700'}` }, opt.label)))));
};
