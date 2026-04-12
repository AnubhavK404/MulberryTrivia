import React, { useState, useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';
import { PlayerCard } from '../components/PlayerCard';
import { TimerBar } from '../components/TimerBar';
import { MATCH_CONFIG } from '../../shared/constants';
import { motion } from 'framer-motion';

export const QuestionScreen: React.FC = () => {
  const { match, currentQuestion, submitAnswer, loading, userId } = useGameStore();
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const hasSubmitted = useGameStore((state) => state.answeredRoundId === match?.round);

  // Reset local state when the question changes
  useEffect(() => {
    setSelectedIdx(null);
  }, [currentQuestion?.id]);

  if (!match || !currentQuestion) return null;

  const handleSelect = (idx: number) => {
    if (hasSubmitted) return;
    setSelectedIdx(idx);
  };

  const handleSubmit = () => {
    if (selectedIdx === null || hasSubmitted) return;
    submitAnswer(selectedIdx);
  };

  const handleTimeout = () => {
    if (!hasSubmitted) {
      submitAnswer(-1); // -1 indicates timeout
    }
  };

  const isHost = match.hostId === userId;
  const youColor = '#a855f7'; // Tumblr Purple
  const opponentColor = '#fb7185'; // Rosy Red

  return (
    <div className="flex flex-col min-h-screen bg-spotify-950">
      <div className="sticky top-0 z-10 flex justify-between items-center p-2 bg-spotify-950/80 backdrop-blur-md border-b border-spotify-800/50">
        <PlayerCard 
          username={match.hostUsername} 
          avatar={match.hostAvatar} 
          score={match.scores?.host ?? 0} 
          isHost 
          isActive={match.answers?.[match.round]?.[match.hostId] !== undefined} 
          nameColor={isHost ? youColor : opponentColor}
        />
        <div className="flex flex-col items-center shrink-0">
          <div className="text-spotify-gold italic text-xl font-black tracking-tighter leading-none mb-1.5 drop-shadow-[0_0_8px_rgba(29,185,84,0.3)]">
            VS
          </div>
          <div className="text-[7px] uppercase tracking-[0.4em] text-spotify-cream/20 font-bold whitespace-nowrap">
            {(match.maxRounds || 15) - match.round > 0 
              ? `${(match.maxRounds || 15) - match.round} Rounds Left` 
              : 'Final Round'}
          </div>
        </div>
        <PlayerCard 
          username={match.guestUsername || 'Guest'} 
          avatar={match.guestAvatar} 
          score={match.scores?.guest ?? 0} 
          isActive={match.answers?.[match.round]?.[match.guestId!] !== undefined} 
          reversed
          nameColor={!isHost ? youColor : opponentColor}
        />
      </div>

      <div className="sticky top-[88px] z-10">
        <TimerBar 
          duration={MATCH_CONFIG.ROUND_TIMER_S} 
          isActive={!hasSubmitted} 
          onTimeout={handleTimeout} 
        />
      </div>

      <div className="flex-1 flex flex-col p-6 gap-6 pb-12 w-full max-w-2xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="flex-1 flex items-center justify-center text-center min-h-[120px] py-4"
        >
          <h2 
            className="text-xl md:text-3xl font-bold text-spotify-cream leading-tight"
            dangerouslySetInnerHTML={{ __html: `"${currentQuestion.text}"` }}
          />
        </motion.div>

        <div className="grid grid-cols-1 gap-3">
          {currentQuestion.options.map((option, idx) => (
            <motion.button
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.1, type: "spring", stiffness: 200, damping: 20 }}
              onClick={() => handleSelect(idx)}
              disabled={hasSubmitted}
              className={`w-full py-4 px-5 rounded-2xl text-left transition-all duration-300 border-2 ${
                selectedIdx === idx 
                  ? 'bg-spotify-gold border-spotify-cream/20 text-spotify-950 scale-[1.01] shadow-glow' 
                  : 'bg-spotify-900/40 border-spotify-800 text-spotify-cream/70 hover:bg-spotify-800/60 disabled:opacity-50'
              }`}
            >
              <div className="flex items-center justify-between pointer-events-none">
                <span 
                  className="font-medium text-sm md:text-base flex-1 pr-4"
                  dangerouslySetInnerHTML={{ __html: option }}
                />
                <span className="text-[8px] opacity-30 uppercase tracking-widest font-bold whitespace-nowrap">Option {String.fromCharCode(65 + idx)}</span>
              </div>
            </motion.button>
          ))}
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="pt-4"
        >
          <button
            onClick={handleSubmit}
            disabled={selectedIdx === null || hasSubmitted || loading}
            className={`w-full py-5 rounded-2xl font-bold uppercase tracking-widest transition-all duration-300 ${
              selectedIdx !== null && !hasSubmitted
                ? 'bg-spotify-gold text-spotify-950 shadow-glow hover:scale-[1.02] active:scale-95'
                : 'bg-spotify-900/40 border border-spotify-800 text-spotify-cream/20 cursor-not-allowed'
            }`}
          >
            {hasSubmitted ? 'Waiting for opponent...' : 'Lock In Answer'}
          </button>
          
          {hasSubmitted && (
            <p className="text-center mt-4 text-xs text-spotify-gold/60 italic animate-pulse">
              You've locked in your answer!
            </p>
          )}
        </motion.div>
      </div>
    </div>
  );
};
