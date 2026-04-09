import React from 'react';
import { useGameStore } from '../store/useGameStore';

export const TopStatusBar: React.FC = () => {
  const { stats } = useGameStore();

  return (
    <div className="flex justify-between items-center px-4 py-2 bg-mulberry-950/50 backdrop-blur-sm border-b border-mulberry-800 text-xs font-medium tracking-widest uppercase text-mulberry-gold/60">
      <div className="flex gap-4">
        <span>{stats?.onlineCount || 0} Online</span>
        <span>{stats?.playingCount || 0} Playing</span>
        <span>{stats?.waitingCount || 0} Waiting</span>
      </div>
      <div className="italic normal-case tracking-normal">Mulberry Trivia</div>
    </div>
  );
};
