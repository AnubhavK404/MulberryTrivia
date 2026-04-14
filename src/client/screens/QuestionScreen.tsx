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
  const youColor = '#FF4500'; // Devvit orange
  const opponentColor = '#a855f7'; // Purple

  return (
    <div className="flex flex-col flex-1 bg-transparent w-full">
      {/* ── MOBILE ONLY HEADER (Hidden on Desktop) ── */}
      <div className="lg:hidden sticky top-0 z-20 flex justify-between items-center px-4 py-2 bg-white border-b border-devvit-lightGray shadow-sm mx-[-16px]">
        <PlayerCard 
          username={match.hostUsername} 
          avatar={match.hostAvatar} 
          score={match.scores?.host ?? 0} 
          isHost 
          isActive={match.answers?.[match.round]?.[match.hostId] !== undefined} 
        />
        <div className="text-devvit-black text-xs font-black uppercase tracking-widest opacity-40 mx-4">VS</div>
        <PlayerCard 
          username={match.guestUsername || 'Guest'} 
          avatar={match.guestAvatar} 
          score={match.scores?.guest ?? 0} 
          isActive={match.answers?.[match.round]?.[match.guestId!] !== undefined} 
          reversed
        />
      </div>

      <div className="lg:hidden sticky top-[53px] z-20 mx-[-16px]">
        <TimerBar 
          duration={MATCH_CONFIG.ROUND_TIMER_S} 
          isActive={!hasSubmitted} 
          onTimeout={handleTimeout} 
        />
      </div>

      {/* ── MAIN CONTENT AREA (Responsive) ── */}
      <div className="w-full flex-1 flex flex-col lg:grid lg:grid-cols-12 lg:gap-12 items-start justify-center py-4 lg:py-8">
        
        {/* DESKTOP SIDEBAR: HOST (Col 1-3) */}
        <motion.div
           initial={{ opacity: 0, x: -30 }}
           animate={{ opacity: 1, x: 0 }}
           className="hidden lg:flex lg:col-span-3 flex-col gap-8 sticky top-24"
        >
          <div className={`p-6 rounded-[2rem] border transition-all duration-500 scale-100 ${
            match.answers?.[match.round]?.[match.hostId] !== undefined 
            ? 'bg-green-50 border-green-200' 
            : 'bg-white border-devvit-lightGray shadow-sm'
          }`}>
             <div className="flex flex-col items-center gap-4 text-center">
                <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-white shadow-sm">
                   {match.hostAvatar ? <img src={match.hostAvatar} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-devvit-offWhite flex items-center justify-center text-xl font-black text-devvit-orange">{match.hostUsername?.[0]}</div>}
                </div>
                <div>
                   <p className="text-[9px] uppercase font-black tracking-widest text-devvit-gray">Host</p>
                   <h3 className="text-lg font-black text-devvit-black truncate w-full max-w-[150px]">{match.hostUsername}</h3>
                </div>
                <div className="w-full h-px bg-devvit-lightGray/50" />
                <div>
                   <p className="text-[9px] uppercase font-black tracking-widest text-devvit-gray">Score</p>
                   <p className="text-2xl font-black text-devvit-black">{match.scores?.host ?? 0}</p>
                </div>
             </div>
          </div>
          
          <div className="bg-devvit-offWhite p-5 rounded-2xl border border-devvit-lightGray">
             <div className="text-[9px] uppercase font-black text-devvit-gray tracking-widest mb-2">Match Progress</div>
             <p className="text-xs font-bold text-devvit-black">
                Round {match.round} of {match.maxRounds}
             </p>
          </div>
        </motion.div>

        {/* CENTER COLUMN: QUESTION & OPTIONS (Col 4-9) */}
        <div className="col-span-1 lg:col-span-6 flex flex-col items-center gap-8 w-full max-w-2xl mx-auto px-2">
          
          {/* Desktop Timer (Alternative layout) */}
          <div className="hidden lg:flex w-full flex-col gap-2">
             <div className="flex justify-between items-center px-1">
                <span className="text-[9px] font-black uppercase text-devvit-gray tracking-widest">Time Remaining</span>
             </div>
             <div className="h-2 bg-devvit-offWhite border border-devvit-lightGray rounded-full overflow-hidden">
                <TimerBar 
                  duration={MATCH_CONFIG.ROUND_TIMER_S} 
                  isActive={!hasSubmitted} 
                  onTimeout={handleTimeout} 
                />
             </div>
          </div>

          {/* Question Box */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-devvit-lightGray text-center"
          >
            <div className="text-[8px] font-black text-devvit-orange uppercase tracking-widest mb-1">Round {match.round}</div>
            <h2 
              className="text-lg md:text-xl font-black text-devvit-black leading-tight tracking-tight px-4"
              dangerouslySetInnerHTML={{ __html: `"${currentQuestion.text}"` }}
            />
          </motion.div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
            {currentQuestion.options.map((option, idx) => (
              <motion.button
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                onClick={() => handleSelect(idx)}
                disabled={hasSubmitted}
                className={`w-full py-4 px-6 rounded-2xl text-left transition-all duration-200 border-2 flex flex-col justify-center min-h-[80px] ${
                  selectedIdx === idx 
                    ? 'bg-devvit-orange border-devvit-orange text-white shadow-glow-orange md:translate-y-[-2px]' 
                    : 'bg-white border-devvit-lightGray text-devvit-black hover:border-devvit-orange hover:shadow-sm'
                }`}
              >
                <div className={`text-[8px] font-black uppercase tracking-widest mb-1 ${selectedIdx === idx ? 'text-white/60' : 'text-devvit-gray'}`}>Choice {String.fromCharCode(65 + idx)}</div>
                <span 
                  className="font-black text-base leading-snug"
                  dangerouslySetInnerHTML={{ __html: option }}
                />
              </motion.button>
            ))}
          </div>

          {/* Submit Section */}
          <div className="w-full flex flex-col items-center gap-4 mt-2">
            <button
              onClick={handleSubmit}
              disabled={selectedIdx === null || hasSubmitted || loading}
              className={`w-full max-w-sm py-4 rounded-full font-black uppercase tracking-widest transition-all duration-200 text-lg ${
                selectedIdx !== null && !hasSubmitted
                  ? 'bg-devvit-black text-white shadow-md active:scale-95'
                  : 'bg-devvit-lightGray text-devvit-gray/50 cursor-not-allowed border border-devvit-lightGray'
              }`}
            >
              {hasSubmitted ? 'Waiting...' : 'Submit Answer'}
            </button>

            {hasSubmitted && (
               <div className="flex flex-col items-center gap-1">
                  <p className="text-devvit-orange font-black uppercase tracking-widest text-[9px] animate-pulse">Answer Received</p>
               </div>
            )}
          </div>
        </div>

        {/* DESKTOP SIDEBAR: GUEST (Col 10-12) */}
        <motion.div
           initial={{ opacity: 0, x: 30 }}
           animate={{ opacity: 1, x: 0 }}
           className="hidden lg:flex lg:col-span-3 flex-col gap-8 sticky top-24 items-end"
        >
          <div className={`p-6 rounded-[2rem] border transition-all duration-500 w-full ${
            match.answers?.[match.round]?.[match.guestId!] !== undefined 
            ? 'bg-green-50 border-green-200' 
            : 'bg-white border-devvit-lightGray shadow-sm'
          }`}>
             <div className="flex flex-col items-center gap-4 text-center">
                <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-white shadow-sm">
                   {match.guestAvatar ? <img src={match.guestAvatar} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-devvit-offWhite flex items-center justify-center text-xl font-black text-devvit-orange">{match.guestUsername?.[0]}</div>}
                </div>
                <div>
                   <p className="text-[9px] uppercase font-black tracking-widest text-devvit-gray">Guest</p>
                   <h3 className="text-lg font-black text-devvit-black truncate w-full max-w-[150px]">{match.guestUsername}</h3>
                </div>
                <div className="w-full h-px bg-devvit-lightGray/50" />
                <div>
                   <p className="text-[9px] uppercase font-black tracking-widest text-devvit-gray">Score</p>
                   <p className="text-2xl font-black text-devvit-black">{match.scores?.guest ?? 0}</p>
                </div>
             </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
};
