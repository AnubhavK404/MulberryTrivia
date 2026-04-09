import React from 'react';

interface PlayerCardProps {
  username: string | null;
  avatar: string | null;
  score: number;
  isHost?: boolean;
  isActive?: boolean;
}

export const PlayerCard: React.FC<PlayerCardProps> = ({ username, avatar, score, isHost, isActive }) => {
  return (
    <div className={`flex items-center gap-3 p-2 pr-4 rounded-full transition-all duration-300 ${isActive ? 'bg-mulberry-800 shadow-glow border border-mulberry-gold/30' : 'bg-mulberry-900/30'}`}>
      <div className="relative">
        <div className={`w-10 h-10 rounded-full overflow-hidden border-2 ${isActive ? 'border-mulberry-gold' : 'border-mulberry-800'}`}>
          {avatar ? (
            <img src={avatar} alt={username || 'Player'} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-mulberry-700 flex items-center justify-center text-sm font-serif text-mulberry-gold/50">
              {username?.[0] || '?'}
            </div>
          )}
        </div>
        {isActive && (
          <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-mulberry-gold rounded-full border-2 border-mulberry-900 animate-pulse" />
        )}
      </div>
      <div className="flex flex-col">
        <div className="text-[10px] text-mulberry-gold/60 uppercase tracking-tighter leading-none mb-0.5">
          {isHost ? 'Host' : 'Guest'}
        </div>
        <div className="text-xs font-medium text-mulberry-cream/80 truncate w-16 leading-none">
          {username || '...'}
        </div>
      </div>
      <div className="text-lg font-serif text-mulberry-gold ml-1">
        {score}
      </div>
    </div>
  );
};
