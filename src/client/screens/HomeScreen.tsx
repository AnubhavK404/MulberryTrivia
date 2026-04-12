import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { DifficultySelector } from '../components/DifficultySelector';
import { TopStatusBar } from '../components/TopStatusBar';
import { MatchState } from '../../shared/types';
import logo from '../assets/logo.png';

const ease = [0.22, 1, 0.36, 1] as [number, number, number, number];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.07, duration: 0.5, ease },
  }),
};

export const HomeScreen: React.FC = () => {
  const createMatch = useGameStore((s) => s.createMatch);

  const listMatches = useGameStore((s) => s.listMatches);
  const joinMatch = useGameStore((s) => s.joinMatch);
  
  const loading = useGameStore((s) => s.loading);
  const error = useGameStore((s) => s.error);
  const username = useGameStore((s) => s.username);

  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [isPublic, setIsPublic] = useState(true);
  const [view, setView] = useState<'home' | 'browse' | 'join'>('home');
  const [publicMatches, setPublicMatches] = useState<MatchState[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [joinError, setJoinError] = useState('');
  const joinInputRef = useRef<HTMLInputElement>(null);



  useEffect(() => {
    if (view === 'join') {
      setTimeout(() => joinInputRef.current?.focus(), 50);
    }
    
    // Auto-refresh match list every 10s when browsing
    let interval: any;
    if (view === 'browse') {
      interval = setInterval(async () => {
        const matches = await listMatches();
        setPublicMatches(matches);
      }, 10000);
    }

    return () => clearInterval(interval);
  }, [view, listMatches]);

  const handleCreateMatch = () => createMatch(difficulty, isPublic);

  const handleBrowsePublic = async () => {
    const matches = await listMatches();
    setPublicMatches(matches);
    setView('browse');
  };

  // Refresh only — does NOT touch view state to avoid resetting the poll interval
  const handleRefreshMatches = async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      const matches = await listMatches();
      setPublicMatches(matches);
    } finally {
      setRefreshing(false);
    }
  };

  const handleJoinSubmit = () => {
    const code = joinCode.trim();
    if (!/^\d{4}$/.test(code)) {
      setJoinError('Please enter a valid 4-digit numeric code.');
      return;
    }
    setJoinError('');
    joinMatch(code);
  };

  const handleJoinKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleJoinSubmit();
    if (e.key === 'Escape') { setView('home'); setJoinCode(''); setJoinError(''); }
  };

  return (
    <div className="flex flex-col min-h-screen bg-spotify-950 relative">

      <div className="relative z-10 flex-1 flex flex-col items-center justify-start p-6 sm:p-10 pb-32 overflow-y-auto">
        <AnimatePresence mode="wait">

          {/* ── HOME ──────────────────────────────────────────────────────── */}
          {view === 'home' && (
            <motion.div
              key="home"
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, y: -10 }}
              className="w-full max-w-sm flex flex-col items-center gap-8"
            >
              {/* Brand */}
              <motion.div variants={fadeUp} custom={0} className="text-center space-y-4">
                <div className="relative inline-block">
                  <div className="absolute inset-0 bg-mulberry-500/25 blur-3xl rounded-full animate-pulse" />
                  <div className="absolute inset-0 bg-spotify-gold/10 blur-2xl rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
                  <img src={logo} alt="Mulberry Logo" className="w-40 h-40 object-contain relative z-10 drop-shadow-[0_0_30px_rgba(168,85,247,0.3)]" />
                </div>
                <h1 className="text-4xl sm:text-5xl font-black text-spotify-cream tracking-tighter -mt-4 drop-shadow-2xl">
                  Mulberry
                </h1>
                <p className="text-sm font-medium text-spotify-gray tracking-wide">
                  competitive trivia · reddit exclusive
                </p>
                
                <div className="w-full space-y-2 mt-2">
                  <div className="text-[10px] uppercase tracking-[0.25em] text-spotify-gray font-bold text-left px-1">
                    Your Nickname
                  </div>
                  <input
                    type="text"
                    value={username}
                    maxLength={10}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^a-zA-Z]/g, '').slice(0, 10);
                      useGameStore.getState().setUsername(val);
                    }}
                    placeholder="Enter Name..."
                    className="w-full bg-spotify-900 border border-spotify-800 rounded-xl px-4 py-3 text-spotify-cream focus:border-mulberry-500 focus:ring-1 focus:ring-mulberry-500/20 outline-none transition-all placeholder:text-spotify-gray/30"
                  />
                  <div className="text-[9px] text-spotify-gray/50 italic text-left px-1">
                    Max 10 letters · No numbers
                  </div>
                </div>
              </motion.div>

              <div className="w-full space-y-5">
                {/* Difficulty */}
                <motion.div variants={fadeUp} custom={1} className="space-y-2">
                  <div className="text-[10px] uppercase tracking-[0.25em] text-spotify-gray font-bold px-1">
                    Difficulty
                  </div>
                  <DifficultySelector value={difficulty} onChange={setDifficulty} />
                </motion.div>

                {/* Public toggle */}
                <motion.div
                  variants={fadeUp}
                  custom={2}
                  className="flex items-center justify-between px-4 py-3.5 bg-spotify-900 rounded-xl border border-spotify-800"
                >
                  <div>
                    <div className="text-sm font-semibold text-spotify-cream">Public Match</div>
                    <div className="text-xs text-spotify-gray mt-0.5">Visible to all players</div>
                  </div>
                  <button
                    onClick={() => setIsPublic(!isPublic)}
                    className={`w-12 h-6 rounded-full transition-all duration-300 relative flex-shrink-0 ml-4 ${isPublic ? 'bg-spotify-gold' : 'bg-spotify-800'}`}
                    aria-label="Toggle public match"
                  >
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all duration-300 ${isPublic ? 'left-7' : 'left-1'}`} />
                  </button>
                </motion.div>

                {/* Error */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-3 bg-red-900/20 border border-red-800/60 rounded-xl text-red-400 text-xs text-center"
                    >
                      {error}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Actions */}
                <motion.div variants={fadeUp} custom={3} className="space-y-3 pt-1">
                  <button
                    id="create-match-btn"
                    onClick={handleCreateMatch}
                    disabled={loading}
                    className="w-full py-4 bg-spotify-gold text-spotify-950 font-bold text-sm rounded-full shadow-glow hover:scale-[1.02] hover:brightness-110 transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-spotify-950/30 border-t-spotify-950 rounded-full animate-spin" />
                        Creating...
                      </span>
                    ) : 'Create Match'}
                  </button>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      id="browse-public-btn"
                      onClick={handleBrowsePublic}
                      className="py-3.5 bg-mulberry-900/40 text-mulberry-200 text-sm font-semibold rounded-full border border-mulberry-700/30 hover:bg-mulberry-800/40 hover:border-mulberry-600/40 transition-all"
                    >
                      Browse
                    </button>
                    <button
                      id="join-by-code-btn"
                      onClick={() => setView('join')}
                      className="py-3.5 bg-spotify-900 text-spotify-cream text-sm font-semibold rounded-full border border-spotify-800 hover:bg-spotify-800 hover:border-spotify-700 transition-all"
                    >
                      Join by Code
                    </button>
                  </div>
                </motion.div>

                {/* AI mode separator */}
                <motion.div variants={fadeUp} custom={4} className="flex items-center gap-3 w-full opacity-30">
                  <div className="flex-1 h-px bg-spotify-800" />
                  <div className="text-[10px] font-black tracking-[0.2em] text-spotify-gray uppercase shrink-0">OR</div>
                  <div className="flex-1 h-px bg-spotify-800" />
                </motion.div>

                <motion.div variants={fadeUp} custom={5} className="w-full">
                  <button
                    id="practice-ai-btn"
                    onClick={() => createMatch(difficulty, false, true)}
                    disabled={loading}
                    className="w-full py-4 bg-white/5 border border-white/10 text-white/50 font-bold text-sm rounded-full hover:bg-white/10 hover:text-white hover:border-white/20 transition-all active:scale-95 disabled:opacity-50"
                  >
                    {loading ? (
                       <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/10 border-t-white/40 rounded-full animate-spin" />
                        Initializing AI...
                      </span>
                    ) : 'Practice vs AI Bot'}
                  </button>
                </motion.div>
              </div>

              <motion.div variants={fadeUp} custom={6} className="text-[9px] text-spotify-gray/30 uppercase tracking-[0.4em] pb-4">
                Version 1.1.0 · Developed by u/anubhavss
              </motion.div>
            </motion.div>
          )}

          {/* ── JOIN BY CODE ────────────────────────────────────────────── */}
          {view === 'join' && (
            <motion.div
              key="join"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-sm flex flex-col gap-6"
            >
              <div className="flex items-center justify-between">
                <button
                  onClick={() => { setView('home'); setJoinCode(''); setJoinError(''); }}
                  className="group flex items-center gap-1.5 text-spotify-gray hover:text-spotify-cream transition-colors text-xs font-bold uppercase tracking-widest"
                >
                  <svg className="w-4 h-4 transform group-active:scale-90 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
                  </svg>
                  <span>Back</span>
                </button>
                <h2 className="text-base font-black text-spotify-cream tracking-tighter">Join a Match</h2>
                <div className="w-16" />
              </div>

              <div>
                <p className="text-sm font-semibold text-spotify-cream mb-1">Match Code</p>
                <p className="text-xs text-spotify-gray">Ask the host for their 4-digit code.</p>
              </div>

              <input
                ref={joinInputRef}
                id="join-code-input"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={4}
                value={joinCode}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                  setJoinCode(val);
                  if (joinError) setJoinError('');
                }}
                onKeyDown={handleJoinKeyDown}
                placeholder="0 0 0 0"
                className="w-full text-center text-5xl font-black tracking-[0.6em] py-7 px-4 bg-spotify-900 border-2 border-spotify-800 focus:border-spotify-gold rounded-2xl text-spotify-cream outline-none transition-all duration-200 placeholder:text-spotify-800"
              />

              <AnimatePresence>
                {(joinError || error) && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-3 bg-red-900/20 border border-red-800/60 rounded-xl text-red-400 text-xs text-center"
                  >
                    {joinError || error}
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                id="join-submit-btn"
                onClick={handleJoinSubmit}
                disabled={joinCode.length !== 4 || loading}
                className="w-full py-4 bg-spotify-gold text-spotify-950 font-bold rounded-full shadow-glow hover:scale-[1.02] hover:brightness-110 transition-all duration-200 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-spotify-950/30 border-t-spotify-950 rounded-full animate-spin" />
                    Joining...
                  </span>
                ) : 'Join Match →'}
              </button>
            </motion.div>
          )}

          {/* ── BROWSE PUBLIC ──────────────────────────────────────────── */}
          {view === 'browse' && (
            <motion.div
              key="browse"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-sm space-y-5"
            >
              <div className="flex justify-between items-center">
                <button
                  onClick={() => setView('home')}
                  className="text-spotify-gray hover:text-spotify-cream transition-colors text-sm flex items-center gap-1.5"
                >
                  ← Back
                </button>
                <h2 className="text-base font-bold text-spotify-cream">Public Matches</h2>
                <button
                  id="refresh-matches-btn"
                  onClick={handleRefreshMatches}
                  disabled={refreshing}
                  className="flex items-center gap-1.5 text-xs text-spotify-gold/60 hover:text-spotify-gold transition-colors uppercase tracking-widest font-bold disabled:opacity-40"
                >
                  {refreshing ? (
                    <>
                      <span className="w-3 h-3 border-2 border-spotify-gold/30 border-t-spotify-gold rounded-full animate-spin inline-block" />
                      <span>Refreshing</span>
                    </>
                  ) : 'Refresh'}
                </button>
              </div>

              <div className="space-y-2">
                {publicMatches.length > 0 ? (
                  publicMatches.map((m, i) => (
                    <motion.button
                      key={m.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                      onClick={() => joinMatch(m.id)}
                      disabled={loading}
                      className="w-full p-4 bg-spotify-900 border border-spotify-800 rounded-xl flex items-center justify-between hover:bg-spotify-800 hover:border-spotify-700 transition-all group disabled:opacity-50"
                    >
                      <div className="text-left min-w-0">
                        <div className="text-sm font-semibold text-spotify-cream truncate">{m.hostUsername}'s Match</div>
                        <div className="text-[10px] uppercase tracking-widest text-spotify-gray mt-0.5">
                          {m.difficulty} · #{m.id}
                        </div>
                      </div>
                      <div className="text-xs text-spotify-gold opacity-0 group-hover:opacity-100 transition-opacity shrink-0 pl-4 font-bold">Join →</div>
                    </motion.button>
                  ))
                ) : (
                  <div className="text-center py-20 text-spotify-gray/40 text-sm space-y-3">
                    <div className="text-4xl">🟢</div>
                    <div className="font-semibold">No open matches</div>
                    <div className="text-xs text-spotify-gray/20">Create one and invite a friend!</div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

