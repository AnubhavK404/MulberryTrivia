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

  const winner = hostWins
    ? { name: match.hostUsername, avatar: match.hostAvatar, role: 'Host' }
    : { name: match.guestUsername ?? 'Guest', avatar: match.guestAvatar, role: 'Guest' };

  const isCurrentPlayerWinner = hostWins
    ? match.hostId === userId
    : match.guestId === userId;

  const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.12 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 260, damping: 22 } },
  };

  const getResultStyle = () => {
    if (isTie) return 'bg-spotify-950';
    if (isCurrentPlayerWinner) {
      // Sunset after war victory: Deep indigo into warm dusk
      return 'bg-[radial-gradient(circle_at_top,_#1e1b4b_0%,_#422006_40%,_#121212_100%)] border-emerald-500/5 shadow-[inset_0_0_100px_rgba(245,158,11,0.05)]';
    }
    // Losing state: Aggressive red
    return 'bg-[radial-gradient(circle_at_center,_#450a0a_0%,_#121212_100%)] border-0';
  };

  return (
    <div className={`flex flex-col min-h-screen items-center justify-center p-8 transition-all duration-[2000ms] relative overflow-hidden ${getResultStyle()}`}>
      
      {/* ── Match Particles (Fireflies for Win, Embers for Loss) ───────── */}
      {!isTie && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(isCurrentPlayerWinner ? 8 : 12)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ 
                opacity: [0, 0.4, 0], 
                scale: [0, 1, 0],
                x: [Math.random() * 200 - 100, Math.random() * 400 - 200],
                y: [Math.random() * 200 - 100, Math.random() * -600] // Upward drift for fireflies
              }}
              transition={{ 
                duration: isCurrentPlayerWinner ? 8 + Math.random() * 4 : 2 + Math.random() * 2, 
                repeat: Infinity, 
                delay: Math.random() * 5,
                ease: "easeInOut"
              }}
              className={`absolute left-1/2 top-1/2 w-1.5 h-1.5 rounded-full blur-[1px] ${
                isCurrentPlayerWinner ? 'bg-orange-300 shadow-[0_0_12px_#fbbf24]' : 'bg-red-500 shadow-[0_0_8px_red]'
              }`}
            />
          ))}
        </div>
      )}

      {/* ── Personal Attack Vignette (Loss Only) ──────────────────────── */}
      {!isCurrentPlayerWinner && !isTie && (
        <div className="absolute inset-0 pointer-events-none z-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_rgba(0,0,0,0.8)_100%)]" />
          <motion.div 
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 0.1, repeat: Infinity }}
            className="absolute inset-0 bg-red-900/10 mix-blend-overlay"
          />
        </div>
      )}

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className={`w-full max-w-sm flex flex-col items-center gap-8 text-center relative z-10 ${
          !isCurrentPlayerWinner && !isTie ? 'animate-shake' : ''
        }`}
      >
        {/* Result headline */}
        <motion.div variants={itemVariants} className="space-y-2 relative">
          <div className="text-[9px] uppercase tracking-[0.5em] text-spotify-gray font-bold">
            Match Over
          </div>
          {isTie ? (
            <h2 className="text-4xl font-black text-spotify-cream tracking-tight">It's a Draw</h2>
          ) : (
            <div className="relative inline-block">
              <h2 className={`text-5xl font-black text-spotify-cream tracking-tight leading-tight relative overflow-hidden ${
                !isCurrentPlayerWinner ? 'animate-glitch' : ''
              }`}>
                {isCurrentPlayerWinner ? (
                  <div className="flex flex-col items-center">
                    <span className="relative inline-block text-spotify-gold drop-shadow-[0_0_15px_rgba(251,191,36,0.2)]">
                      You Win!
                    </span>
                    <motion.p 
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.5, duration: 1.5 }}
                      className="text-xs text-orange-200/40 italic font-light tracking-[0.2em] mt-3"
                    >
                      The dust settles. You remain.
                    </motion.p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <span className="text-red-500 drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]">Opponent wins!</span>
                    <motion.p 
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 1.2 }}
                      className="text-xs text-red-500/40 italic font-medium tracking-wide mt-2"
                    >
                      Embarrassing... truly.
                    </motion.p>
                  </div>
                )}
              </h2>
            </div>
          )}
        </motion.div>

        {/* Winner avatar */}
        {!isTie && (
          <motion.div
            variants={itemVariants}
            className="relative"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.3 }}
              className={`relative w-32 h-32 sm:w-40 sm:h-40 ${isCurrentPlayerWinner ? 'animate-float' : ''}`}
            >
              <div className={`absolute inset-0 blur-3xl rounded-full ${isCurrentPlayerWinner ? 'bg-spotify-gold/30' : 'bg-red-500/20'}`} />
              <div className={`relative w-full h-full rounded-full border-4 shadow-glow overflow-hidden ${isCurrentPlayerWinner ? 'border-spotify-gold' : 'border-red-500/50'}`}>
                {winner.avatar ? (
                  <img src={winner.avatar} alt={winner.name ?? 'Winner'} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-spotify-900 flex items-center justify-center text-5xl font-black text-spotify-gold">
                    {winner.name?.[0]?.toUpperCase() ?? '?'}
                  </div>
                )}
              </div>
              <div className={`absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-spotify-950 text-[9px] font-black uppercase tracking-widest whitespace-nowrap ${isCurrentPlayerWinner ? 'bg-spotify-gold' : 'bg-spotify-gray'}`}>
                {winner.role}
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Final scores */}
        <motion.div variants={itemVariants} className="w-full bg-spotify-900/60 backdrop-blur-md border border-spotify-800 rounded-2xl p-5 space-y-3">
          <div className="text-[9px] uppercase tracking-[0.25em] text-spotify-gray font-bold text-center mb-4">
            Final Score
          </div>
          {[{ name: match.hostUsername, avatar: match.hostAvatar, score: hostScore, wins: hostWins, label: 'Host' },
            { name: match.guestUsername ?? 'Guest', avatar: match.guestAvatar, score: guestScore, wins: !hostWins && !isTie, label: 'Guest' }]
            .map((p, i) => (
              <div key={i}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  p.wins ? 'bg-spotify-gold/10 border border-spotify-gold/40' : 'bg-spotify-950/40'
                }`}
              >
                <div className={`w-9 h-9 rounded-full overflow-hidden flex-shrink-0 border-2 ${p.wins ? 'border-spotify-gold' : 'border-spotify-800'}`}>
                  {p.avatar ? (
                    <img src={p.avatar} alt={p.name ?? 'Player'} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-spotify-800 flex items-center justify-center text-xs font-bold text-spotify-gray">
                      {p.name?.[0]?.toUpperCase() ?? '?'}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <div className="text-[10px] text-spotify-gray uppercase tracking-wider">{p.label}</div>
                  <div className="text-sm font-semibold text-spotify-cream truncate">{p.name ?? 'Player'}</div>
                </div>
                <div className={`text-xl font-black ${p.wins ? 'text-spotify-gold' : 'text-spotify-gray'}`}>{p.score}</div>
              </div>
            ))
          }
        </motion.div>

        {/* Actions */}
        <motion.div variants={itemVariants} className="flex flex-col gap-3 w-full">
          <button
            id="rematch-btn"
            onClick={rematch}
            disabled={loading}
            className="group relative w-full py-4 bg-spotify-gold text-spotify-950 font-bold rounded-full shadow-glow hover:scale-[1.02] hover:brightness-110 transition-all duration-200 active:scale-95 overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="relative z-10">
              {loading ? 'Starting...' : 'Instant Rematch'}
            </span>
            {!loading && (
              <motion.div 
                 animate={{ x: ['-100%', '200%'] }}
                 transition={{ duration: 1, repeat: Infinity, repeatDelay: 3 }}
                 className="absolute inset-0 bg-white/20 skew-x-[-20deg]"
              />
            )}
          </button>
          <button
            id="quit-to-menu-btn"
            onClick={handleQuit}
            className="w-full py-4 bg-white/5 border border-white/10 text-spotify-gray hover:text-white font-bold rounded-full transition-all active:scale-95 text-[10px] uppercase tracking-[0.3em]"
          >
            Quit to Main Menu
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
};

