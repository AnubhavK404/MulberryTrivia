import React from 'react';

interface PlayerCardProps {
  username: string | null;
  avatar: string | null;
  score: number;
  isHost?: boolean;
  isActive?: boolean;
  reversed?: boolean;
  nameColor?: string;
}

export const PlayerCard: React.FC<PlayerCardProps> = ({ username, avatar, score, isHost, isActive, reversed, nameColor }) => {
  return (
    <div className={`flex items-center gap-2 sm:gap-3 p-1.5 rounded-full transition-all duration-300 ${isActive ? 'bg-white shadow-[0_4px_16px_rgba(255,69,0,0.15)] border-2 border-devvit-orange' : 'bg-white/60 border border-devvit-lightGray shadow-sm'} ${reversed ? 'flex-row-reverse pl-4 pr-1.5' : 'pr-4 pl-1.5'}`}>
      <div className="relative">
        <div className={`w-10 h-10 sm:w-12 sm:h-12 flex-shrink-0 rounded-full overflow-hidden border-2 ${isActive ? 'border-devvit-orange shadow-glow-orange' : 'border-devvit-lightGray'}`}>
          {avatar ? (
            <img src={avatar} alt={username || 'Player'} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-devvit-offWhite flex items-center justify-center text-xs sm:text-sm font-bold text-devvit-gray">
              {username?.[0]?.toUpperCase() || '?'}
            </div>
          )}
        </div>
        {isActive && (
          <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-devvit-orange rounded-full border-2 border-white animate-pulse shadow-sm" />
        )}
      </div>
      <div className={`flex flex-col min-w-0 ${reversed ? 'items-end' : 'items-start'}`}>
        <div className="text-[9px] sm:text-[10px] text-devvit-gray uppercase tracking-widest font-bold mb-0.5 opacity-80">
          {isHost ? 'Host' : 'Guest'}
        </div>
        <div 
          className="text-sm sm:text-base font-black truncate max-w-[80px] sm:max-w-[130px] leading-tight text-devvit-black"
          style={{ color: nameColor ? nameColor : undefined }}
        >
          {username || 'Waiting...'}
        </div>
      </div>
      <div className={`text-xl sm:text-2xl font-black text-devvit-black ${reversed ? 'mr-2 sm:mr-4' : 'ml-2 sm:ml-4'}`}>
        {score}
      </div>
    </div>
  );
};
