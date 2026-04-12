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
    <div className="flex flex-col h-screen bg-spotify-950 items-center justify-center gap-10 relative">
      <div className="absolute inset-0 bg-mulberry-glow pointer-events-none z-0" />
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-[9px] uppercase tracking-[0.5em] text-spotify-gray font-bold"
      >
        {isHost ? 'You are the Host' : 'Get ready...'}
      </motion.div>

      <div className="relative flex items-center justify-center w-64 h-64">
        {/* Pulsing rings */}
        <motion.div
          animate={{ scale: [1, 1.4, 1], opacity: [0.15, 0, 0.15] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className={`absolute inset-0 rounded-full border ${isGo ? 'border-spotify-gold' : 'border-mulberry-500/50'}`}
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0, 0.1] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          className={`absolute inset-8 rounded-full border ${isGo ? 'border-spotify-gold' : 'border-mulberry-400/30'}`}
        />

        {/* Countdown number */}
        <AnimatePresence mode="wait">
          <motion.div
            key={displayValue}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.5, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className={`text-[9rem] font-black leading-none select-none ${
              isGo ? 'text-spotify-gold' : 'text-spotify-cream'
            }`}
          >
            {displayValue}
          </motion.div>
        </AnimatePresence>
      </div>

      <motion.div
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="text-xs uppercase tracking-[0.4em] text-spotify-gray font-bold"
      >
        Match Beginning
      </motion.div>
    </div>
  );
};

