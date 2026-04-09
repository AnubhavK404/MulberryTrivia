import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { MATCH_CONFIG } from '../../shared/constants';

export const CountdownScreen: React.FC = () => {
  const { startRound, match, userId } = useGameStore();
  const [localCount, setLocalCount] = useState(MATCH_CONFIG.COUNTDOWN_S);
  const isHost = match?.hostId === userId;

  // Tick down the local counter
  useEffect(() => {
    if (localCount <= 0) return;
    const timer = setTimeout(() => setLocalCount((p) => p - 1), 1000);
    return () => clearTimeout(timer);
  }, [localCount]);

  // When the counter hits 0, only the host triggers startRound
  useEffect(() => {
    if (localCount !== 0) return;
    if (isHost) {
      startRound();
    }
    // Guest just waits — the ROUND_STARTED realtime event will update their state
  }, [localCount, isHost, startRound]);

  const displayValue = localCount > 0 ? localCount : 'Go!';

  return (
    <div className="flex flex-col h-screen bg-mulberry-950 items-center justify-center gap-8">
      <div className="text-[9px] uppercase tracking-[0.4em] text-mulberry-gold/40 font-bold">
        {isHost ? 'You are the Host' : 'Opponent is Host'}
      </div>

      <div className="relative flex items-center justify-center">
        {/* Ping rings */}
        <div className="absolute w-56 h-56 border border-mulberry-gold/10 rounded-full animate-ping" />
        <div className="absolute w-44 h-44 border border-mulberry-gold/5 rounded-full animate-ping" style={{ animationDelay: '0.3s' }} />

        {/* Number */}
        <div className={`text-[10rem] font-serif leading-none transition-all duration-300 ${localCount === 0 ? 'text-mulberry-gold scale-110' : 'text-mulberry-cream/80'}`}>
          {displayValue}
        </div>
      </div>

      <div className="text-xs uppercase tracking-[0.4em] text-mulberry-gold/30 font-bold">
        Match Beginning
      </div>
    </div>
  );
};
