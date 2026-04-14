import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { PlayerCard } from '../components/PlayerCard';

export const RoundResultScreen: React.FC = () => {
  const { match, lastRoundResult, startRound, loading, userId } = useGameStore();

  if (!match || !lastRoundResult) return null;

  const { resultType } = lastRoundResult;
  const isWinner = lastRoundResult.winnerId === userId;
  const isDraw = resultType === 'DRAW' || resultType === 'DRAW_NONE';
  const isHostWinner = lastRoundResult.winnerId === match.hostId;
  const isGuestWinner = lastRoundResult.winnerId === match.guestId;
  const isHost = match.hostId === userId;

  useEffect(() => {
    if (!isHost || match.status === 'finished' || loading) return;
    const timer = setTimeout(() => { startRound(); }, 3200);
    return () => clearTimeout(timer);
  }, [isHost, match.status, startRound]);

  const prevRound = match.round;
  const timing = match.timingLogs?.[prevRound];
  const hostTime = timing?.[match.hostId];
  const guestTime = timing?.[match.guestId ?? ''];

  const getResultLabel = (): string => {
    switch (resultType) {
      case 'DRAW_NONE': return 'Both Wrong';
      case 'DRAW': return 'Tie Game';
      case 'FASTEST': return isWinner ? 'Faster!' : 'Slower';
      case 'CORRECT': return isWinner ? 'Correct' : 'Incorrect';
      default: return 'Round Over';
    }
  };

  const getResultSub = (): string => {
    switch (resultType) {
      case 'DRAW_NONE': return 'Neither of you answered correctly';
      case 'DRAW': return 'Perfect synchronization!';
      case 'FASTEST': return `${isHostWinner ? match.hostUsername : (match.guestUsername ?? 'Guest')} was faster`;
      case 'CORRECT': return `Only ${isHostWinner ? match.hostUsername : (match.guestUsername ?? 'Guest')} was right`;
      default: return '';
    }
  };

  return (
    <div className="flex flex-col flex-1 bg-white w-full h-full min-h-screen">
      <div className="flex-1 flex flex-col p-4 md:p-6 relative z-10 w-full overflow-y-auto">
        <div className="w-full max-w-[1200px] mx-auto flex flex-col lg:grid lg:grid-cols-12 lg:gap-6 items-center lg:items-center py-2 lg:py-6">
          
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="hidden lg:flex lg:col-span-3 flex-col gap-4 w-full">
             <div className={`p-6 rounded-3xl border transition-all duration-300 ${isHostWinner ? 'bg-green-50 border-green-200' : 'bg-white border-devvit-lightGray'}`}>
                <div className="flex flex-col items-center gap-4 text-center">
                   <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-white shadow-sm bg-white">
                      {match.hostAvatar ? <img src={match.hostAvatar} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-devvit-offWhite flex items-center justify-center text-xl font-black text-devvit-orange">{match.hostUsername?.[0]}</div>}
                   </div>
                   <div>
                      <p className="text-[9px] uppercase font-black tracking-widest text-devvit-gray">Host</p>
                      <h3 className="text-lg font-black text-devvit-black truncate">{match.hostUsername}</h3>
                   </div>
                   <div className="w-full h-px bg-devvit-lightGray/50" />
                   <div className="space-y-4 w-full">
                      <div>
                         <p className="text-[8px] uppercase font-black text-devvit-gray mb-1">Answer</p>
                         <div className={`p-3 rounded-xl border text-[11px] font-black uppercase ${match.answers[prevRound]?.[match.hostId] === lastRoundResult.question.correctIndex ? 'bg-green-100/50 text-green-700 border-green-200' : 'bg-red-50 text-red-600 border-red-100'}`}>
                            {match.answers[prevRound]?.[match.hostId] === -1 ? (
                                <span className="text-red-500 font-black">Timer Ran Out</span>
                            ) : (
                                <span dangerouslySetInnerHTML={{ __html: match.answers[prevRound]?.[match.hostId] !== undefined ? lastRoundResult.question.options[match.answers[prevRound]![match.hostId]!] : 'Skipped' }} />
                            )}
                            {hostTime !== undefined && <p className="text-[9px] opacity-60 mt-1">{(hostTime / 1000).toFixed(2)}s</p>}
                         </div>
                      </div>
                      <div>
                         <p className="text-[8px] uppercase font-black text-devvit-gray">Score</p>
                         <p className="text-3xl font-black text-devvit-black">{lastRoundResult.scores.host}</p>
                      </div>
                   </div>
                </div>
             </div>
          </motion.div>

          <div className="col-span-1 lg:col-span-6 flex flex-col items-center gap-6 w-full text-center">
             <div className="space-y-3">
                <div className={`inline-block px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${isWinner ? 'bg-green-50 border-green-200 text-green-600' : isDraw ? 'bg-devvit-offWhite border-devvit-lightGray text-devvit-gray' : 'bg-red-50 border-red-200 text-red-600'}`}>
                   Round {match.round} Decisions
                </div>
                <h2 className="text-3xl md:text-5xl font-black text-devvit-black tracking-tight">{getResultLabel()}</h2>
                <p className="text-xs font-bold text-devvit-gray max-w-xs mx-auto">{getResultSub()}</p>
             </div>

             <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md bg-devvit-offWhite p-4 md:p-6 rounded-3xl border border-devvit-lightGray shadow-sm">
                <span className="text-[8px] uppercase tracking-widest font-black text-devvit-gray mb-1 block opacity-60">The Correct Answer</span>
                <h3 className="text-lg md:text-xl font-black text-green-600 leading-tight" dangerouslySetInnerHTML={{ __html: lastRoundResult.correctAnswerText || '---' }} />
             </motion.div>

             <div className="lg:hidden w-full max-w-sm space-y-3">
                <PlayerCard username={match.hostUsername} avatar={match.hostAvatar} score={lastRoundResult.scores.host} isHost isActive={isHostWinner} />
                <PlayerCard username={match.guestUsername} avatar={match.guestAvatar} score={lastRoundResult.scores.guest} isActive={isGuestWinner} reversed />
             </div>

             <div className="bg-white px-6 py-3 rounded-full border border-devvit-lightGray text-center min-w-[200px] mt-2 shadow-sm">
                {match.status === 'finished' ? (
                    <span className="text-[9px] font-black uppercase text-devvit-orange tracking-widest animate-pulse">Match Concluded</span>
                ) : loading ? (
                    <div className="flex items-center gap-2 justify-center">
                       <div className="w-3 h-3 border-2 border-devvit-orange/30 border-t-devvit-orange rounded-full animate-spin" />
                       <span className="text-[9px] font-black uppercase text-devvit-orange tracking-widest">Prepping Round {match.round + 1}</span>
                    </div>
                ) : (
                    <span className="text-[9px] font-black uppercase text-devvit-gray tracking-widest">Next round starting soon</span>
                )}
             </div>
          </div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="hidden lg:flex lg:col-span-3 flex-col gap-4 w-full">
             <div className={`p-6 rounded-3xl border transition-all duration-300 ${isGuestWinner ? 'bg-green-50 border-green-200' : 'bg-white border-devvit-lightGray'}`}>
                <div className="flex flex-col items-center gap-4 text-center">
                   <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-white shadow-sm bg-white">
                      {match.guestAvatar ? <img src={match.guestAvatar} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-devvit-offWhite flex items-center justify-center text-xl font-black text-devvit-orange">{match.guestUsername?.[0]}</div>}
                   </div>
                   <div>
                      <p className="text-[9px] uppercase font-black tracking-widest text-devvit-gray">Guest</p>
                      <h3 className="text-lg font-black text-devvit-black truncate">{match.guestUsername || 'Guest'}</h3>
                   </div>
                   <div className="w-full h-px bg-devvit-lightGray/50" />
                   <div className="space-y-4 w-full">
                      <div>
                         <p className="text-[8px] uppercase font-black text-devvit-gray mb-1">Answer</p>
                         <div className={`p-3 rounded-xl border text-[11px] font-black uppercase ${match.answers[prevRound]?.[match.guestId ?? ''] === lastRoundResult.question.correctIndex ? 'bg-green-100/50 text-green-700 border-green-200' : 'bg-red-50 text-red-600 border-red-100'}`}>
                            {match.answers[prevRound]?.[match.guestId ?? ''] === -1 ? (
                                <span className="text-red-500 font-black">Timer Ran Out</span>
                            ) : (
                                <span dangerouslySetInnerHTML={{ __html: match.answers[prevRound]?.[match.guestId ?? ''] !== undefined ? lastRoundResult.question.options[match.answers[prevRound]![match.guestId ?? '']!] : 'Skipped' }} />
                            )}
                            {guestTime !== undefined && <p className="text-[9px] opacity-60 mt-1">{(guestTime / 1000).toFixed(2)}s</p>}
                         </div>
                      </div>
                      <div>
                         <p className="text-[8px] uppercase font-black text-devvit-gray">Score</p>
                         <p className="text-3xl font-black text-devvit-black">{lastRoundResult.scores.guest}</p>
                      </div>
                   </div>
                </div>
             </div>
          </motion.div>

        </div>
      </div>
    </div>
  );
};
