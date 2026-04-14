import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { MATCH_CONFIG } from '../../shared/constants';

export const CountdownScreen: React.FC = () => {
  const { startRound, match, userId } = useGameStore();
  const [localCount, setLocalCount] = useState(MATCH_CONFIG.COUNTDOWN_S);
  const isHost = match?.hostId === userId;

  useEffect(() => {
    if (localCount <= 0) return;
    const timer = setTimeout(() => setLocalCount((p) => p - 1), 1000);
    return () => clearTimeout(timer);
  }, [localCount]);

  useEffect(() => {
    if (localCount !== 0) return;
    if (isHost) startRound();
  }, [localCount, isHost, startRound]);

  const displayValue = localCount > 0 ? String(localCount) : 'Go!';
  const isGo = localCount === 0;

  return (
    <div className="flex flex-col flex-1 bg-transparent items-center justify-center gap-10 relative">
      <div className="absolute inset-0 bg-devvit-gradient pointer-events-none z-0 opacity-40 rounded-[50%]" />
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-[10px] uppercase tracking-[0.5em] text-devvit-gray font-black z-10"
      >
        {isHost ? 'You are the Host' : 'Get ready...'}
      </motion.div>

      <div className="relative flex items-center justify-center w-64 h-64 z-10">
        {/* Pulsing rings */}
        <motion.div
          animate={{ scale: [1, 1.4, 1], opacity: [0.15, 0, 0.15] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className={`absolute inset-0 rounded-full border-4 ${isGo ? 'border-devvit-orange shadow-glow-orange' : 'border-devvit-lightGray shadow-sm'}`}
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0, 0.3] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          className={`absolute inset-8 rounded-full border-4 ${isGo ? 'border-devvit-orange/50' : 'border-devvit-lightGray'}`}
        />
        
        <div className="absolute inset-12 bg-white rounded-full shadow-md z-0" />

        {/* Countdown number */}
        <AnimatePresence mode="wait">
          <motion.div
            key={displayValue}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.5, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className={`text-[8rem] font-black leading-none select-none z-10 drop-shadow-sm ${
              isGo ? 'text-devvit-orange' : 'text-devvit-black'
            }`}
          >
            {displayValue}
          </motion.div>
        </AnimatePresence>
      </div>

      <motion.div
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="text-sm uppercase tracking-[0.4em] text-devvit-gray font-black z-10"
      >
        Match Beginning
      </motion.div>
    </div>
  );
};

