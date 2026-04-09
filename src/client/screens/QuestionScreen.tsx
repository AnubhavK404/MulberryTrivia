import React, { useState, useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';
import { PlayerCard } from '../components/PlayerCard';
import { TimerBar } from '../components/TimerBar';
import { ScoreIndicator } from '../components/ScoreIndicator';
import { MATCH_CONFIG } from '../../shared/constants';

export const QuestionScreen: React.FC = () => {
  const { match, currentQuestion, submitAnswer, loading } = useGameStore();
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  // Reset local state when the question changes
  useEffect(() => {
    setSelectedIdx(null);
    setHasSubmitted(false);
  }, [currentQuestion?.id]);

  if (!match || !currentQuestion) return null;

  const handleSelect = (idx: number) => {
    if (hasSubmitted) return;
    setSelectedIdx(idx);
  };

  const handleSubmit = () => {
    if (selectedIdx === null || hasSubmitted) return;
    setHasSubmitted(true);
    submitAnswer(selectedIdx);
  };

  const handleTimeout = () => {
    if (!hasSubmitted) {
      setHasSubmitted(true);
      submitAnswer(-1); // -1 indicates timeout
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-mulberry-950">
      <div className="sticky top-0 z-10 flex justify-between items-center p-4 bg-mulberry-950/80 backdrop-blur-md border-b border-mulberry-800/50">
        <PlayerCard 
          username={match.hostUsername} 
          avatar={match.hostAvatar} 
          score={match.scores?.host ?? 0} 
          isHost 
          isActive={match.answers?.[match.round]?.[match.hostId] !== undefined} 
        />
        <div className="flex flex-col items-center gap-2">
          <div className="text-[10px] uppercase tracking-[0.2em] text-mulberry-gold/40 font-bold">Round {match.round}</div>
          <ScoreIndicator currentRound={match.round} maxRounds={match.maxRounds || MATCH_CONFIG.MAX_ROUNDS} />
        </div>
        <PlayerCard 
          username={match.guestUsername || 'Guest'} 
          avatar={match.guestAvatar} 
          score={match.scores?.guest ?? 0} 
          isActive={match.answers?.[match.round]?.[match.guestId!] !== undefined} 
        />
      </div>

      <div className="sticky top-[88px] z-10">
        <TimerBar 
          duration={MATCH_CONFIG.ROUND_TIMER_S} 
          isActive={!hasSubmitted} 
          onTimeout={handleTimeout} 
        />
      </div>

      <div className="flex-1 flex flex-col p-6 gap-6 pb-12">
        <div className="flex-1 flex items-center justify-center text-center min-h-[120px] py-4">
          <h2 
            className="text-xl md:text-2xl font-serif text-mulberry-cream leading-relaxed italic"
            dangerouslySetInnerHTML={{ __html: `"${currentQuestion.text}"` }}
          />
        </div>

        <div className="grid grid-cols-1 gap-3">
          {currentQuestion.options.map((option, idx) => (
            <button
              key={idx}
              onClick={() => handleSelect(idx)}
              disabled={hasSubmitted}
              className={`w-full py-4 px-5 rounded-2xl text-left transition-all duration-300 border-2 ${
                selectedIdx === idx 
                  ? 'bg-mulberry-gold border-mulberry-cream/20 text-mulberry-950 scale-[1.01] shadow-glow' 
                  : 'bg-mulberry-900/40 border-mulberry-800 text-mulberry-cream/70 hover:bg-mulberry-800/60 disabled:opacity-50'
              }`}
            >
              <div className="flex items-center justify-between pointer-events-none">
                <span 
                  className="font-medium text-sm md:text-base flex-1 pr-4"
                  dangerouslySetInnerHTML={{ __html: option }}
                />
                <span className="text-[8px] opacity-30 uppercase tracking-widest font-bold whitespace-nowrap">Option {String.fromCharCode(65 + idx)}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="pt-4">
          <button
            onClick={handleSubmit}
            disabled={selectedIdx === null || hasSubmitted || loading}
            className={`w-full py-5 rounded-2xl font-bold uppercase tracking-widest transition-all duration-300 ${
              selectedIdx !== null && !hasSubmitted
                ? 'bg-mulberry-gold text-mulberry-950 shadow-glow hover:scale-[1.02] active:scale-95'
                : 'bg-mulberry-900/40 border border-mulberry-800 text-mulberry-cream/20 cursor-not-allowed'
            }`}
          >
            {hasSubmitted ? 'Waiting for opponent...' : 'Lock In Answer'}
          </button>
          
          {hasSubmitted && (
            <p className="text-center mt-4 text-xs text-mulberry-gold/60 italic animate-pulse">
              You've locked in your answer!
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
