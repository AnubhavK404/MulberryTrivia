import React from 'react';

interface ScoreIndicatorProps {
  currentRound: number;
  maxRounds: number;
}

export const ScoreIndicator: React.FC<ScoreIndicatorProps> = ({ currentRound, maxRounds }) => {
  return (
    <div className="flex gap-2">
      {Array.from({ length: maxRounds }).map((_, i) => (
        <div 
          key={i}
          className={`h-1 w-8 rounded-full transition-all duration-500 ${i < currentRound ? 'bg-mulberry-gold' : 'bg-mulberry-800'}`}
        />
      ))}
    </div>
  );
};
