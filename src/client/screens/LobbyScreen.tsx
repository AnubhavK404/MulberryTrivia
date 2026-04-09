import React from 'react';
import { useGameStore } from '../store/useGameStore';
import { PlayerCard } from '../components/PlayerCard';
import { MatchCodeBox } from '../components/MatchCodeBox';
import { TopStatusBar } from '../components/TopStatusBar';

export const LobbyScreen: React.FC = () => {
  const { match, startRound, loading, error, userId, resetGame } = useGameStore();

  if (!match) return null;

  const isHost = match.hostId === userId;
  const guestJoined = match.guestId !== null;

  return (
    <div className="flex flex-col min-h-screen bg-mulberry-950">
      <TopStatusBar />

      <div className="flex-1 flex flex-col items-center justify-between p-8 py-12">
        {/* Status header */}
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-serif text-mulberry-cream">
            {guestJoined ? 'Ready to Play' : 'Waiting for Opponent'}
          </h2>
          <p className="text-sm text-mulberry-gold/50 italic">
            {guestJoined
              ? 'Both players are in the room'
              : isHost
              ? 'Share the code below to invite someone'
              : 'Host will start the game soon'}
          </p>
        </div>

        {/* Players */}
        <div className="flex flex-col gap-6 w-full max-w-xs items-center">
          <PlayerCard
            username={match.hostUsername}
            avatar={match.hostAvatar}
            score={0}
            isHost
            isActive={guestJoined}
          />

          <div className="flex flex-col items-center gap-1">
            <div className={`text-2xl font-serif italic transition-colors duration-500 ${guestJoined ? 'text-mulberry-gold/60' : 'text-mulberry-gold/20'}`}>
              vs
            </div>
            {!guestJoined && (
              <div className="text-[9px] uppercase tracking-[0.25em] text-mulberry-gold/30 font-bold animate-pulse">
                Waiting for Guest
              </div>
            )}
          </div>

          <PlayerCard
            username={match.guestUsername || 'Opponent...'}
            avatar={match.guestAvatar}
            score={0}
            isHost={false}
            isActive={guestJoined}
          />
        </div>

        {/* Bottom actions */}
        <div className="w-full max-w-xs space-y-5 pt-4">
          {error && (
            <div className="p-3 bg-red-900/20 border border-red-800/60 rounded-xl text-red-400 text-xs text-center">
              {error}
            </div>
          )}

          {/* Share code — only show to host before game starts */}
          {isHost && !guestJoined && <MatchCodeBox code={match.id} />}

          {/* Game starting indicator */}
          {guestJoined && (
            <div className="flex flex-col items-center gap-3 py-4">
              <div className="w-7 h-7 border-4 border-mulberry-gold/20 border-t-mulberry-gold rounded-full animate-spin" />
              <div className="text-[9px] uppercase tracking-[0.25em] text-mulberry-gold font-bold">
                Game Starting...
              </div>
              {/* Manual start escape hatch, host only */}
              {isHost && (
                <button
                  id="force-start-btn"
                  onClick={() => startRound()}
                  disabled={loading}
                  className="text-[9px] text-mulberry-gold/30 underline underline-offset-4 hover:text-mulberry-gold/60 transition-colors mt-1"
                >
                  Not starting? Force start
                </button>
              )}
            </div>
          )}

          {/* Leave */}
          <button
            onClick={resetGame}
            className="w-full py-4 text-mulberry-cream/30 text-sm hover:text-mulberry-cream/60 transition-colors uppercase tracking-widest"
          >
            Leave Match
          </button>
        </div>
      </div>
    </div>
  );
};
