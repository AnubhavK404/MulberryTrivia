import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';

export const WinnerScreen: React.FC = () => {
  const { match, userId, resetGame, rematch, quitMatch, loading } = useGameStore();

  if (!match) return null;

  const handleQuit = async () => {
    await quitMatch();
    resetGame();
  };

  const hostScore = match.scores.host;
  const guestScore = match.scores.guest;
  const isTie = hostScore === guestScore;
  const hostWins = hostScore > guestScore;

  const isCurrentPlayerWinner = hostWins ? match.hostId === userId : match.guestId === userId;

  return (
    <div className="flex flex-col flex-1 items-center justify-center p-4 md:p-6 bg-white w-full h-full min-h-screen relative overflow-hidden">
      
      {/* Subtle Background Particles */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
         {[...Array(10)].map((_, i) => (
           <motion.div
             key={i}
             animate={{ 
               y: [0, -200], 
               opacity: [0, 1, 0],
               x: [0, (Math.random() - 0.5) * 100]
             }}
             transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 5 }}
             className="absolute bottom-0 left-1/2 w-1 h-1 bg-devvit-orange rounded-full"
             style={{ left: `${Math.random() * 100}%` }}
           />
         ))}
      </div>

      <div className="w-full max-w-[1000px] flex flex-col items-center gap-8 relative z-10 py-4">
        
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center space-y-4">
          <div className="inline-block px-4 py-1.5 bg-devvit-black text-white text-[10px] font-black uppercase tracking-widest rounded-full">Final Result</div>
          <h2 className={`text-6xl md:text-8xl font-black tracking-tighter leading-none ${isCurrentPlayerWinner ? 'text-devvit-orange' : isTie ? 'text-devvit-black' : 'text-red-500'}`}>
            {isTie ? 'DRAW' : isCurrentPlayerWinner ? 'VICTORY' : 'DEFEAT'}
          </h2>
          <p className="text-sm font-bold text-devvit-gray uppercase tracking-widest">
            {isTie ? 'Well played, it was a tie!' : isCurrentPlayerWinner ? 'You outscored the opponent.' : 'The opponent was faster today.'}
          </p>
        </motion.div>

        {/* Competitor Comparison Grid */}
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Host Card */}
          <div className={`p-5 rounded-3xl border-2 transition-all ${hostWins ? 'bg-green-50 border-green-200' : 'bg-white border-devvit-lightGray'}`}>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-white shadow-sm flex-shrink-0">
                {match.hostAvatar ? <img src={match.hostAvatar} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-devvit-offWhite flex items-center justify-center font-black text-devvit-orange text-xl">{match.hostUsername?.[0]}</div>}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[9px] uppercase font-black text-devvit-gray">Host</p>
                <h3 className="text-xl font-black text-devvit-black truncate">{match.hostUsername}</h3>
              </div>
              <div className="text-right">
                <p className="text-[9px] uppercase font-black text-devvit-gray">Score</p>
                <p className="text-3xl font-black text-devvit-black">{hostScore}</p>
              </div>
            </div>
          </div>

          {/* Guest Card */}
          <div className={`p-5 rounded-3xl border-2 transition-all ${!hostWins && !isTie ? 'bg-green-50 border-green-200' : 'bg-white border-devvit-lightGray'}`}>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-white shadow-sm flex-shrink-0">
                {match.guestAvatar ? <img src={match.guestAvatar} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-devvit-offWhite flex items-center justify-center font-black text-devvit-orange text-xl">{match.guestUsername?.[0]}</div>}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[9px] uppercase font-black text-devvit-gray">Guest</p>
                <h3 className="text-xl font-black text-devvit-black truncate">{match.guestUsername || 'Guest'}</h3>
              </div>
              <div className="text-right">
                <p className="text-[9px] uppercase font-black text-devvit-gray">Score</p>
                <p className="text-3xl font-black text-devvit-black">{guestScore}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Global Stats Mockup */}
        <div className="w-full p-4 bg-devvit-offWhite border border-devvit-lightGray rounded-2xl flex items-center justify-between">
           <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-devvit-orange/10 flex items-center justify-center text-devvit-orange">
                 <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd" /></svg>
              </div>
              <span className="text-[10px] font-black uppercase text-devvit-gray tracking-widest">Arena Performance Calibrated</span>
           </div>
           <span className="text-[10px] font-black text-devvit-orange">PRO GRADE</span>
        </div>

        {/* Actions */}
        <div className="w-full flex flex-col md:flex-row gap-4">
          <button
            onClick={rematch} disabled={loading}
            className="flex-1 py-5 bg-devvit-orange text-white font-black rounded-full shadow-lg active:scale-95 transition-all text-xl uppercase tracking-widest"
          >
            {loading ? 'Preparing...' : 'Rematch'}
          </button>
          <button
            onClick={handleQuit}
            className="flex-1 py-5 bg-devvit-black text-white font-black rounded-full shadow-lg active:scale-95 transition-all text-xl uppercase tracking-widest"
          >
            Leave Arena
          </button>
        </div>

      </div>
    </div>
  );
};