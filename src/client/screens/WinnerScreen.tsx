import React from 'react';
import { useGameStore } from '../store/useGameStore';
import { PlayerCard } from '../components/PlayerCard';

export const WinnerScreen: React.FC = () => {
  const { match, userId, resetGame } = useGameStore();

  if (!match) return null;

  const hostScore = match.scores.host;
  const guestScore = match.scores.guest;
  const isTie = hostScore === guestScore;

  const hostWins = hostScore > guestScore;
  const winner = hostWins
    ? { name: match.hostUsername, avatar: match.hostAvatar, role: 'Host' }
    : { name: match.guestUsername ?? 'Guest', avatar: match.guestAvatar, role: 'Guest' };

  const isCurrentPlayerWinner = hostWins
    ? match.hostId === userId
    : match.guestId === userId;

  return (
    <div className="flex flex-col min-h-screen bg-mulberry-950 items-center justify-center p-8 text-center gap-10">
      {/* Result headline */}
      <div className="space-y-3">
        <div className="text-[9px] uppercase tracking-[0.5em] text-mulberry-gold/50 font-bold">
          Match Over
        </div>
        {isTie ? (
          <h2 className="text-4xl font-serif text-mulberry-cream tracking-tight">It's a Draw</h2>
        ) : (
          <h2 className="text-5xl font-serif text-mulberry-cream tracking-tight leading-tight">
            {isCurrentPlayerWinner ? (
              <>You<br /><span className="text-mulberry-gold">Win</span></>
            ) : (
              <>{winner.name}<br /><span className="text-mulberry-gold/70">Wins</span></>
            )}
          </h2>
        )}
      </div>

      {/* Winner avatar */}
      {!isTie && (
        <div className="relative group">
          <div className="absolute inset-0 bg-mulberry-gold/15 blur-3xl rounded-full transition-all duration-1000 group-hover:bg-mulberry-gold/25" />
          <div className="relative w-36 h-36 rounded-full border-4 border-mulberry-gold p-1 shadow-glow overflow-hidden">
            {winner.avatar ? (
              <img src={winner.avatar} alt={winner.name} className="w-full h-full object-cover rounded-full" />
            ) : (
              <div className="w-full h-full bg-mulberry-900 flex items-center justify-center text-5xl font-serif text-mulberry-gold/40">
                {winner.name?.[0]?.toUpperCase() ?? '?'}
              </div>
            )}
          </div>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-mulberry-gold rounded-full text-mulberry-950 text-[9px] font-bold uppercase tracking-widest whitespace-nowrap">
            {winner.role}
          </div>
        </div>
      )}

      {/* Final scores */}
      <div className="glass rounded-2xl p-5 w-full max-w-xs space-y-4">
        <div className="text-[9px] uppercase tracking-[0.25em] text-mulberry-gold/40 font-bold text-center">
          Final Scores
        </div>
        <div className="space-y-2">
          <PlayerCard
            username={match.hostUsername}
            avatar={match.hostAvatar}
            score={match.scores.host}
            isHost
            isActive={hostWins}
          />
          <PlayerCard
            username={match.guestUsername ?? 'Guest'}
            avatar={match.guestAvatar}
            score={match.scores.guest}
            isHost={false}
            isActive={!hostWins && !isTie}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 w-full max-w-xs">
        <button
          id="play-again-btn"
          onClick={resetGame}
          className="w-full py-5 bg-mulberry-gold text-mulberry-950 font-bold rounded-2xl shadow-glow hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(197,163,88,0.35)] transition-all duration-300 active:scale-95"
        >
          Play Again
        </button>
        <button
          id="back-to-home-btn"
          onClick={resetGame}
          className="w-full py-4 text-mulberry-cream/30 text-sm hover:text-mulberry-cream/60 transition-colors uppercase tracking-widest"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
};
