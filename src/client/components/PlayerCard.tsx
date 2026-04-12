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
    <div className={`flex items-center gap-1.5 sm:gap-2 p-1 rounded-full transition-all duration-300 ${isActive ? 'bg-spotify-800/80 shadow-glow border border-white/5' : 'bg-spotify-900/10'} ${reversed ? 'flex-row-reverse pl-3 pr-1' : 'pr-3 pl-1'}`}>
      <div className="relative">
        <div className={`w-9 h-9 sm:w-11 sm:h-11 flex-shrink-0 rounded-full overflow-hidden border-2 ${isActive ? 'border-spotify-gold' : 'border-spotify-800'}`}>
          {avatar ? (
            <img src={avatar} alt={username || 'Player'} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-spotify-700 flex items-center justify-center text-[10px] sm:text-sm font-bold text-spotify-gold/50">
              {username?.[0]?.toUpperCase() || '?'}
            </div>
          )}
        </div>
        {isActive && (
          <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-spotify-gold rounded-full border-2 border-spotify-900 animate-pulse" />
        )}
      </div>
      <div className={`flex flex-col min-w-0 ${reversed ? 'items-end' : 'items-start'}`}>
        <div className="text-[7px] sm:text-[9px] text-spotify-gray uppercase tracking-tighter leading-none mb-0.5 opacity-50">
          {isHost ? 'Host' : 'Guest'}
        </div>
        <div 
          className="text-xs sm:text-base font-black truncate max-w-[65px] sm:max-w-[120px] leading-none"
          style={{ color: nameColor || '#ffffff' }}
        >
          {username || 'Waiting...'}
        </div>
      </div>
      <div className={`text-base sm:text-xl font-black text-white ${reversed ? 'mr-1 sm:mr-3' : 'ml-1 sm:ml-3'}`}>
        {score}
      </div>
    </div>
  );
};
