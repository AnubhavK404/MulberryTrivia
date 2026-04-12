import React from 'react';

interface ScoreIndicatorProps {
  currentRound: number;
  maxRounds: number;
}

export const ScoreIndicator: React.FC<ScoreIndicatorProps> = ({ currentRound, maxRounds }) => {
  return (
    <div className="flex gap-1">
      {Array.from({ length: maxRounds }).map((_, i) => (
        <div 
          key={i}
          className={`h-1 w-3 sm:w-6 rounded-full transition-all duration-500 ${i < currentRound ? 'bg-spotify-gold' : 'bg-spotify-800'}`}
        />
      ))}
    </div>
  );
};
