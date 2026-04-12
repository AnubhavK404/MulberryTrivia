import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';

export const ArenaScreen: React.FC = () => {
  return (
    <div className="flex-1 flex flex-col p-6 items-center justify-center text-center space-y-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-16 h-16 bg-spotify-gold/10 rounded-full flex items-center justify-center border border-spotify-gold/20"
      >
        <svg className="w-8 h-8 text-spotify-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      </motion.div>
      <div className="space-y-2">
        <h2 className="text-2xl font-black text-spotify-cream">Multiplayer Arena</h2>
        <p className="text-sm text-spotify-gray max-w-[240px] leading-relaxed">
          High-stakes global matchmaking and competitive tournaments are currently under development.
        </p>
      </div>
      <button className="px-6 py-2 rounded-full border border-white/10 text-xs font-bold uppercase tracking-widest text-spotify-gray opacity-50 cursor-not-allowed">
        Under Development
      </button>
    </div>
  );
};
