import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';

export const StatsScreen: React.FC = () => {
  const { username } = useGameStore();

  return (
    <div className="flex-1 flex flex-col p-4 md:p-8 space-y-6 h-full overflow-hidden">
      <div className="flex items-center gap-5">
        <div className="w-14 h-14 rounded-2xl bg-devvit-black flex items-center justify-center text-2xl font-black text-white shadow-md border-2 border-white">
          {username?.[0]?.toUpperCase() || 'P'}
        </div>
        <div className="space-y-0.5">
          <h2 className="text-2xl font-black text-devvit-black tracking-tight">{username || 'Player'}</h2>
          <p className="text-[9px] text-devvit-orange uppercase tracking-[0.2em] font-black opacity-80">Online Profile</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Matches', val: '0' },
          { label: 'Victory Rate', val: '0%' },
          { label: 'Highest Score', val: '0' },
          { label: 'League Rank', val: 'None' },
        ].map((stat, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={i} 
            className="p-5 bg-devvit-offWhite border border-devvit-lightGray rounded-3xl flex flex-col items-center justify-center space-y-1 shadow-sm"
          >
            <span className="text-xl font-black text-devvit-black leading-none">{stat.val}</span>
            <span className="text-[9px] text-devvit-gray uppercase tracking-wider font-bold">{stat.label}</span>
          </motion.div>
        ))}
      </div>

      <div className="p-6 bg-white border border-devvit-lightGray rounded-3xl space-y-6 shadow-sm flex-1 flex flex-col">
        <div className="flex justify-between items-center border-b border-devvit-lightGray/50 pb-3">
           <h3 className="text-[10px] font-black uppercase tracking-widest text-devvit-black">Match Performance History</h3>
           <span className="text-[8px] font-black text-devvit-orange uppercase">Live Syncing</span>
        </div>
        
        <div className="flex-1 flex items-end justify-between gap-3 px-2 pt-4">
          {[40, 70, 45, 90, 60, 80, 50, 65, 30, 85].map((h, i) => (
            <motion.div 
              initial={{ height: 0 }}
              animate={{ height: `${h}%` }}
              transition={{ delay: 0.5 + i * 0.05, type: 'spring', stiffness: 100 }}
              key={i} 
              className="w-full bg-devvit-orange/80 rounded-t-lg relative group" 
            >
               <div className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-devvit-black text-white text-[8px] px-1.5 py-0.5 rounded pointer-events-none">
                  {h}
               </div>
            </motion.div>
          ))}
        </div>
        
        <div className="text-[9px] text-center text-devvit-gray font-black uppercase tracking-[0.1em] pt-4 border-t border-devvit-lightGray/50">
           Seasonal data is preserved across all Reddit sessions.
        </div>
      </div>
    </div>
  );
};
