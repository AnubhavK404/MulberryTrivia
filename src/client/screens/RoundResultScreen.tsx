import React from 'react';
import { useGameStore } from '../store/useGameStore';
import { PlayerCard } from '../components/PlayerCard';
import { TopStatusBar } from '../components/TopStatusBar';

export const RoundResultScreen: React.FC = () => {
  const { match, lastRoundResult, startRound, loading, userId } = useGameStore();

  if (!match || !lastRoundResult) return null;

  const isWinner = lastRoundResult.winnerId === userId;
  const isDraw = lastRoundResult.winnerId === 'draw';
  const isHostWinner = lastRoundResult.winnerId === match.hostId;
  const isGuestWinner = lastRoundResult.winnerId === match.guestId;
  const isHost = match.hostId === userId;

  // Pull response times from the previous round (round just decremented after submit)
  const prevRound = match.round - 1;
  const timing = match.timingLogs?.[prevRound];
  const hostTime = timing?.[match.hostId];
  const guestTime = timing?.[match.guestId ?? ''];

  const resultLabel = isDraw
    ? "Time's Up"
    : isWinner
    ? 'You Got It!'
    : 'Opponent Was Faster';

  const resultSub = isDraw
    ? 'No one answered in time'
    : `${isHostWinner ? match.hostUsername : (match.guestUsername ?? 'Guest')} answered first`;

  return (
    <div className="flex flex-col min-h-screen bg-mulberry-950">
      <TopStatusBar />

      <div className="flex-1 flex flex-col items-center justify-between p-8 py-10">
        {/* Result headline */}
        <div className="text-center space-y-2">
          <div className={`text-[9px] uppercase tracking-[0.4em] font-bold ${isDraw ? 'text-mulberry-cream/30' : isWinner ? 'text-mulberry-gold' : 'text-mulberry-cream/30'}`}>
            {isDraw ? 'No Points' : isWinner ? '+ 1 Point' : 'Opponent scored'}
          </div>
          <h2 className="text-3xl font-serif text-mulberry-cream">{resultLabel}</h2>
          <p className="text-sm text-mulberry-gold/50 italic">{resultSub}</p>
        </div>

        {/* Player score cards */}
        <div className="flex flex-col gap-4 w-full max-w-xs">
          <div className="space-y-1">
            <PlayerCard
              username={match.hostUsername}
              avatar={match.hostAvatar}
              score={lastRoundResult.scores.host}
              isHost
              isActive={isHostWinner}
            />
            {hostTime !== undefined && (
              <div className="text-[9px] text-right text-mulberry-gold/30 italic pr-4">
                Responded in {(hostTime / 1000).toFixed(2)}s
              </div>
            )}
          </div>

          <div className="text-mulberry-gold/20 font-serif text-xl italic text-center">vs</div>

          <div className="space-y-1">
            <PlayerCard
              username={match.guestUsername ?? 'Guest'}
              avatar={match.guestAvatar}
              score={lastRoundResult.scores.guest}
              isHost={false}
              isActive={isGuestWinner}
            />
            {guestTime !== undefined && (
              <div className="text-[9px] text-right text-mulberry-gold/30 italic pr-4">
                Responded in {(guestTime / 1000).toFixed(2)}s
              </div>
            )}
          </div>
        </div>

        {/* Round progress indicator */}
        <div className="text-[9px] uppercase tracking-[0.3em] text-mulberry-cream/20 font-medium">
          Round {Math.min(prevRound, match.maxRounds)} of {match.maxRounds}
        </div>

        {/* Next-round control */}
        <div className="w-full max-w-xs">
          {isHost ? (
            <button
              id="next-round-btn"
              onClick={() => startRound()}
              disabled={loading}
              className="w-full py-5 bg-mulberry-gold text-mulberry-950 font-bold rounded-2xl shadow-glow hover:scale-[1.02] transition-all active:scale-95 disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-mulberry-950/30 border-t-mulberry-950 rounded-full animate-spin" />
                  Loading Round...
                </span>
              ) : 'Next Round →'}
            </button>
          ) : (
            <div className="w-full py-5 bg-mulberry-900/40 border border-mulberry-800 rounded-2xl text-center">
              <p className="text-mulberry-gold/40 text-xs font-bold uppercase tracking-[0.25em] animate-pulse">
                Waiting for Host...
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
