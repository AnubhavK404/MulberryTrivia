import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { PlayerCard } from '../components/PlayerCard';
import { TopStatusBar } from '../components/TopStatusBar';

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
    // Only the host triggers the next round to avoid race conditions.
    if (!isHost || match.status === 'finished') return;
    
    const timer = setTimeout(() => {
      startRound();
    }, 3000);

    return () => clearTimeout(timer);
  }, [isHost, match.status, startRound]);

  // Pull response times from the previous round (round just decremented after submit)
  const prevRound = match.round - 1;
  const timing = match.timingLogs?.[prevRound];
  const hostTime = timing?.[match.hostId];
  const guestTime = timing?.[match.guestId ?? ''];

  // Context-aware labels based on the discriminated result type
  const getResultLabel = (): string => {
    switch (resultType) {
      case 'DRAW_NONE': return 'Both Wrong';
      case 'DRAW': return 'Dead Heat';
      case 'FASTEST': return isWinner ? 'Speed Wins!' : 'Too Slow';
      case 'CORRECT': return isWinner ? 'You Got It!' : 'Opponent Correct';
      default: return 'Round Over';
    }
  };

  const getResultSub = (): string => {
    switch (resultType) {
      case 'DRAW_NONE': return 'Neither player answered correctly';
      case 'DRAW': return 'Both correct at the same time!';
      case 'FASTEST': {
        const winnerName = isHostWinner ? match.hostUsername : (match.guestUsername ?? 'Guest');
        return `${winnerName} answered faster`;
      }
      case 'CORRECT': {
        const winnerName = isHostWinner ? match.hostUsername : (match.guestUsername ?? 'Guest');
        return `Only ${winnerName} got it right`;
      }
      default: return '';
    }
  };

  const resultLabel = getResultLabel();
  const resultSub = getResultSub();

  const youColor = '#a855f7'; // Tumblr Purple
  const opponentColor = '#fb7185'; // Rosy Red

  // Dynamic backgrounds based on round number to keep it fresh
  const bgGradients = [
    'bg-[radial-gradient(circle_at_top,_#064e3b_0%,_#121212_100%)]', // Deep Emerald
    'bg-[radial-gradient(circle_at_top,_#1e1b4b_0%,_#121212_100%)]', // Midnight Indigo
    'bg-[radial-gradient(circle_at_top,_#450a0a_0%,_#121212_100%)]', // Wine Red
    'bg-[radial-gradient(circle_at_top,_#3f2001_0%,_#121212_100%)]', // Burnt Umber
    'bg-[radial-gradient(circle_at_top,_#2e1065_0%,_#121212_100%)]', // Royal Purple
  ];
  const currentBg = bgGradients[match.round % bgGradients.length];

  return (
    <div className={`flex flex-col min-h-screen transition-all duration-1000 ${currentBg}`}>
      <TopStatusBar />

      <div className="flex-1 flex flex-col items-center justify-between p-8 py-12">
        {/* Result headline */}
        <div className="text-center space-y-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`inline-block px-4 py-1.5 rounded-full text-[10px] uppercase tracking-[0.4em] font-black border backdrop-blur-md ${
              isDraw ? 'bg-white/5 border-white/10 text-white/30' : 
              isWinner ? 'bg-purple-500/10 border-purple-500/30 text-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.2)]' : 
              'bg-red-500/10 border-red-500/30 text-red-400 shadow-[0_0_20px_rgba(244,63,94,0.2)]'
            }`}
          >
            {isDraw ? 'No Points' : isWinner ? 'Round Captured' : 'Point Lost'}
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="space-y-4"
          >
            <h2 className={`text-6xl sm:text-7xl font-black tracking-tighter leading-none break-words ${
              isDraw ? 'text-white/20' : 'text-white drop-shadow-2xl'
            }`}>
              {resultLabel.split(' ').map((word, i, arr) => {
                const isLast = i === arr.length - 1;
                let textColorClass = 'text-white';
                if (isLast) {
                  if (isWinner) textColorClass = 'text-spotify-gold';
                  else if (isDraw) textColorClass = 'text-white/30';
                  else textColorClass = 'text-spotify-burgundy';
                }
                return <span key={i} className={`block ${textColorClass}`}>{word}</span>;
              })}
            </h2>
            <p className="text-[11px] text-spotify-gray uppercase tracking-[0.3em] font-medium opacity-50">
              {resultSub}
            </p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-col items-center gap-2 pt-2"
            >
              <span className="text-[10px] uppercase tracking-[0.5em] text-white/20 font-black mb-1">Correct Answer</span>
              <div className="px-12 py-6 bg-white/[0.03] border border-white/10 rounded-[2.5rem] backdrop-blur-xl shadow-[0_0_60px_rgba(255,255,255,0.05)] ring-1 ring-white/5">
                <span 
                  className="text-xl sm:text-2xl font-black text-spotify-gold tracking-tighter leading-tight block text-center drop-shadow-[0_0_15px_rgba(29,185,84,0.4)]" 
                  dangerouslySetInnerHTML={{ __html: lastRoundResult.correctAnswerText || '---' }} 
                />
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Player score cards */}
        <div className="flex flex-col gap-6 w-full max-w-sm">
          <div className="space-y-1">
            <PlayerCard
              username={match.hostUsername}
              avatar={match.hostAvatar}
              score={lastRoundResult.scores.host}
              isHost
              isActive={isHostWinner}
              nameColor={isHost ? youColor : opponentColor}
            />
            <div className="flex justify-end items-center gap-2 pr-4">
              {hostTime !== undefined && (
                <span className="text-[9px] text-spotify-gold/30 italic">
                  {(hostTime / 1000).toFixed(2)}s ·
                </span>
              )}
              <span 
                className={`text-[9px] font-bold uppercase tracking-wider ${
                  lastRoundResult.question.correctIndex === (match.answers[prevRound]?.[match.hostId] ?? -1) 
                  ? 'text-spotify-gold' : 'text-red-400'
                }`}
                dangerouslySetInnerHTML={{ __html: match.answers[prevRound]?.[match.hostId] !== undefined ? lastRoundResult.question.options[match.answers[prevRound]![match.hostId]!] : 'No Answer' }}
              />
            </div>
          </div>

          <div className="flex flex-col items-center -my-2">
            <div className="text-spotify-gold italic text-2xl font-black tracking-tighter leading-none mb-1 drop-shadow-[0_0_8px_rgba(29,185,84,0.3)]">VS</div>
          </div>

          <div className="space-y-1">
            <PlayerCard
              username={match.guestUsername ?? 'Guest'}
              avatar={match.guestAvatar}
              score={lastRoundResult.scores.guest}
              isHost={false}
              isActive={isGuestWinner}
              reversed
              nameColor={!isHost ? youColor : opponentColor}
            />
            <div className="flex justify-start items-center gap-2 pl-4">
               <span 
                className={`text-[9px] font-bold uppercase tracking-wider ${
                  lastRoundResult.question.correctIndex === (match.answers[prevRound]?.[match.guestId ?? ''] ?? -1) 
                  ? 'text-spotify-gold' : 'text-red-400'
                }`}
                dangerouslySetInnerHTML={{ __html: match.answers[prevRound]?.[match.guestId ?? ''] !== undefined ? lastRoundResult.question.options[match.answers[prevRound]![match.guestId ?? '']!] : 'No Answer' }}
              />
              {guestTime !== undefined && (
                <span className="text-[9px] text-spotify-gold/30 italic">
                  · {(guestTime / 1000).toFixed(2)}s
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Round progress indicator */}
        <div className="text-[10px] uppercase tracking-[0.4em] text-spotify-cream/10 font-black">
          Round {Math.min(prevRound, match.maxRounds || 15)} / {match.maxRounds || 15}
        </div>

        {/* Next-round control */}
        <div className="w-full max-w-xs pt-4">
          <div className="w-full py-5 bg-spotify-900/40 border border-white/5 rounded-3xl text-center backdrop-blur-md">
            {loading ? (
              <span className="flex items-center justify-center gap-2 text-spotify-gold text-xs font-bold uppercase tracking-[0.25em]">
                <span className="w-4 h-4 border-2 border-spotify-gold/30 border-t-spotify-gold rounded-full animate-spin" />
                Next...
              </span>
            ) : (
              <p className="text-spotify-gold/20 text-[9px] font-black uppercase tracking-[0.4em] animate-pulse">
                Continuing Shortly
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
