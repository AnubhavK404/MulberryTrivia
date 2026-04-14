import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { MatchList } from '../components/MatchList';

export const ArenaScreen: React.FC = () => {
  const { joinMatch } = useGameStore();

  return (
    <div className="flex-1 flex flex-col p-4 md:p-8 h-full overflow-hidden">
      <div className="space-y-1 mb-6">
        <h2 className="text-3xl font-black text-devvit-black tracking-tight uppercase">Active Arenas</h2>
        <p className="text-[10px] text-devvit-orange uppercase tracking-[0.2em] font-black">Global Sessions</p>
      </div>

      <div className="flex-1 bg-devvit-offWhite rounded-[2.5rem] border border-devvit-lightGray shadow-inner p-6 overflow-y-auto">
        <div className="max-w-4xl mx-auto h-full">
           <MatchList onJoin={(match) => joinMatch(match.id)} />
        </div>
      </div>
      
      <div className="mt-4 p-4 bg-white border border-devvit-lightGray rounded-3xl flex items-center justify-between shadow-sm">
         <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center animate-pulse">
               <div className="w-2 h-2 bg-green-500 rounded-full" />
            </div>
            <span className="text-[10px] font-black uppercase text-devvit-gray tracking-widest">Live Matchmaking Active</span>
         </div>
      </div>
    </div>
  );
};
