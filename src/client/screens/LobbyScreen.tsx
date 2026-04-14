import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { MatchCodeBox } from '../components/MatchCodeBox';

export const LobbyScreen: React.FC = () => {
  const { match, startRound, loading, error, userId, resetGame } = useGameStore();

  if (!match) return null;

  const isHost = match.hostId === userId;
  const guestJoined = match.guestId !== null;

  useEffect(() => {
    if (match.isAi && isHost && guestJoined && !loading && !error) {
      const timer = setTimeout(() => {
        startRound();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [match.isAi, isHost, guestJoined, loading, error, startRound]);

  return (
    <div className="flex flex-col flex-1 bg-white w-full h-full min-h-screen">
      <div className="flex-1 w-full flex flex-col items-center py-4 lg:py-8 px-4 overflow-y-auto">
        
        {/* Lobby Header */}
        <div className="w-full max-w-5xl flex justify-between items-center mb-6">
          <div className="bg-devvit-offWhite px-4 py-2 rounded-full border border-devvit-lightGray shadow-sm">
             <span className="text-[10px] font-black uppercase text-devvit-gray tracking-widest flex items-center gap-2">
                Room: <span className="text-devvit-black">#{match.id}</span>
             </span>
          </div>
          <button
            onClick={() => resetGame()}
            className="px-4 py-2 rounded-full bg-white border border-devvit-lightGray text-devvit-gray text-[10px] uppercase tracking-widest hover:text-red-500 transition-all font-black"
          >
            Leave Lobby
          </button>
        </div>

        <div className="w-full max-w-5xl flex flex-col lg:grid lg:grid-cols-12 lg:gap-8 items-start">
          
          {/* LEFT: SETTINGS (Desktop Only) */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="hidden lg:flex lg:col-span-3 flex-col gap-4">
             <div className="bg-devvit-offWhite p-6 rounded-3xl border border-devvit-lightGray space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-devvit-black border-b border-devvit-lightGray/50 pb-2">Match Rules</h3>
                <div className="space-y-3">
                   {[
                     { t: 'Rounds', d: `${match.maxRounds}` },
                     { t: 'Difficulty', d: match.difficulty },
                     { t: 'Category', d: 'General' }
                   ].map((r, i) => (
                     <div key={i}>
                       <p className="text-[8px] text-devvit-gray uppercase font-bold tracking-wider">{r.t}</p>
                       <p className="text-sm font-black text-devvit-black capitalize">{r.d}</p>
                     </div>
                   ))}
                </div>
             </div>
          </motion.div>

          {/* CENTER: PLAYERS */}
          <div className="col-span-1 lg:col-span-6 flex flex-col items-center gap-8 w-full text-center">
            <div className="space-y-2">
              <h2 className="text-3xl md:text-4xl font-black text-devvit-black tracking-tight leading-none">
                {match.isAi ? 'Preparing AI' : guestJoined ? 'Match Ready' : 'Awaiting Opponent'}
              </h2>
              <p className="text-sm text-devvit-gray font-bold max-w-xs mx-auto">
                {guestJoined ? 'Connection established.' : 'Share code to invite.'}
              </p>
            </div>

            <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-4">
              {/* Host Card */}
              <div className="w-full sm:w-1/2 bg-white p-6 rounded-3xl border border-devvit-lightGray shadow-sm text-center">
                 <div className="w-20 h-20 rounded-2xl mx-auto mb-3 overflow-hidden border-2 border-devvit-orange shadow-sm">
                    {match.hostAvatar ? <img src={match.hostAvatar} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-devvit-offWhite flex items-center justify-center text-2xl font-black text-devvit-orange">{match.hostUsername?.[0]}</div>}
                 </div>
                 <p className="text-[9px] text-devvit-gray uppercase font-black tracking-widest mb-1">Host</p>
                 <p className="text-lg font-black text-devvit-black truncate px-2">{match.hostUsername}</p>
              </div>

              <div className="text-2xl font-black text-devvit-lightGray italic">VS</div>

              {/* Guest Card */}
              <div className="w-full sm:w-1/2 bg-white p-6 rounded-3xl border border-devvit-lightGray shadow-sm text-center min-h-[160px] flex flex-col items-center justify-center">
                {guestJoined ? (
                  <>
                    <div className="w-20 h-20 rounded-2xl mx-auto mb-3 overflow-hidden border-2 border-devvit-orange shadow-sm">
                        {match.guestAvatar ? <img src={match.guestAvatar} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-devvit-offWhite flex items-center justify-center text-2xl font-black text-devvit-orange">{match.guestUsername?.[0]}</div>}
                    </div>
                    <p className="text-[9px] text-devvit-gray uppercase font-black tracking-widest mb-1">Guest</p>
                    <p className="text-lg font-black text-devvit-black truncate px-2">{match.guestUsername}</p>
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-2 opacity-40">
                    <div className="w-16 h-16 rounded-2xl border-2 border-dashed border-devvit-lightGray flex items-center justify-center font-black text-2xl text-devvit-lightGray">?</div>
                    <p className="text-[9px] font-black uppercase tracking-widest">Waiting...</p>
                  </div>
                )}
              </div>
            </div>

            <div className="w-full max-w-sm pt-4">
               {error && <div className="mb-4 text-red-500 text-xs font-black">{error}</div>}
               {!guestJoined ? (
                 isHost && <MatchCodeBox code={match.id} />
               ) : (
                 <div className="flex flex-col items-center gap-4">
                    <div className="flex items-center gap-2">
                       <div className="w-2 h-2 bg-devvit-orange rounded-full animate-pulse shadow-glow-orange" />
                       <span className="text-[10px] font-black text-devvit-black uppercase tracking-widest">Players Synced</span>
                    </div>
                    {isHost && (
                      <button
                        onClick={() => startRound()}
                        className="w-full py-4 bg-devvit-orange text-white font-black text-xl rounded-full shadow-lg active:scale-95 transition-all"
                      >
                         START MATCH
                      </button>
                    )}
                 </div>
               )}
            </div>
          </div>

          {/* RIGHT: TIPS (Desktop Only) */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="hidden lg:flex lg:col-span-3 flex-col gap-4">
             <div className="bg-devvit-black p-6 rounded-3xl text-white">
                <h3 className="text-sm font-black mb-2 italic">Pro Tip</h3>
                <p className="text-[10px] text-gray-400 leading-relaxed font-medium">
                   Correct answers give more points the faster you lock them in. Efficiency is key.
                </p>
             </div>
          </motion.div>

        </div>
      </div>
    </div>
  );
};