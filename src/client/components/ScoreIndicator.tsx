import React from 'react';

interface ScoreIndicatorProps {
  currentRound: number;
  maxRounds: number;
}

export const ScoreIndicator: React.FC<ScoreIndicatorProps> = ({ currentRound, maxRounds }) => {
  return (
    <div className="flex gap-1.5 drop-shadow-sm">
      {Array.from({ length: maxRounds }).map((_, i) => (
        <div 
          key={i}
          className={`h-1.5 w-3 sm:w-6 rounded-full transition-all duration-500 shadow-inner ${i < currentRound ? 'bg-devvit-orange shadow-[0_0_8px_rgba(255,69,0,0.4)]' : 'bg-devvit-lightGray/80'}`}
        />
      ))}
    </div>
  );
};
