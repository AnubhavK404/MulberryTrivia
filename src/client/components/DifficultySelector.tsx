import React from 'react';
import { Difficulty } from '../../shared/types';

interface DifficultySelectorProps {
  value: Difficulty;
  onChange: (value: Difficulty) => void;
}

export const DifficultySelector: React.FC<DifficultySelectorProps> = ({ value, onChange }) => {
  const options: { label: string; value: Difficulty }[] = [
    { label: 'Easy', value: 'easy' },
    { label: 'Medium', value: 'medium' },
    { label: 'Hard', value: 'hard' },
  ];

  return (
    <div className="flex gap-2 p-1 bg-white rounded-2xl border border-devvit-lightGray shadow-sm">
      {options.map((opt) => {
        const isActive = value === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`flex-1 py-2.5 rounded-xl text-[10px] uppercase font-black tracking-widest transition-all duration-300 ${
              isActive 
                ? 'bg-devvit-black text-white shadow-md' 
                : 'text-devvit-gray hover:text-devvit-black hover:bg-devvit-offWhite'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};
