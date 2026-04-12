import React from 'react';
import { Difficulty } from '../../shared/types';

interface DifficultySelectorProps {
  value: Difficulty;
  onChange: (value: Difficulty) => void;
}

export const DifficultySelector: React.FC<DifficultySelectorProps> = ({ value, onChange }) => {
  const options: { label: string; value: Difficulty; color: string }[] = [
    { label: 'Easy', value: 'easy', color: 'bg-spotify-blue' },
    { label: 'Medium', value: 'medium', color: 'bg-spotify-gold' },
    { label: 'Hard', value: 'hard', color: 'bg-spotify-burgundy' },
  ];

  return (
    <div className="flex gap-4">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`flex-1 py-3 px-6 rounded-lg text-sm font-medium transition-all duration-300 border-2 ${value === opt.value ? `${opt.color} border-spotify-cream/20 text-spotify-cream shadow-glow scale-105` : 'bg-spotify-900/50 border-spotify-800 text-spotify-cream/40 hover:border-spotify-700'}`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
};
