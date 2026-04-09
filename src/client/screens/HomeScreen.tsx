import React, { useState, useEffect, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';
import { DifficultySelector } from '../components/DifficultySelector';
import { TopStatusBar } from '../components/TopStatusBar';
import { MatchState } from '../../shared/types';

export const HomeScreen: React.FC = () => {
  const { createMatch, fetchStats, listMatches, joinMatch, loading, error } = useGameStore();
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [isPublic, setIsPublic] = useState(true);
  const [view, setView] = useState<'home' | 'browse' | 'join'>('home');
  const [publicMatches, setPublicMatches] = useState<MatchState[]>([]);
  const [joinCode, setJoinCode] = useState('');
  const [joinError, setJoinError] = useState('');
  const joinInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 8000);
    return () => clearInterval(interval);
  }, [fetchStats]);

  useEffect(() => {
    if (view === 'join') {
      setTimeout(() => joinInputRef.current?.focus(), 50);
    }
  }, [view]);

  const handleCreateMatch = () => createMatch(difficulty, isPublic);

  const handleBrowsePublic = async () => {
    const matches = await listMatches();
    setPublicMatches(matches);
    setView('browse');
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
    <div className="flex flex-col min-h-screen bg-mulberry-950">
      <TopStatusBar />

      <div className="flex-1 flex flex-col items-center p-6 gap-8">

        {/* ── HOME ──────────────────────────────────────────────────────── */}
        {view === 'home' && (
          <div className="w-full max-w-sm flex flex-col items-center gap-10 py-10">
            {/* Brand */}
            <div className="text-center space-y-2">
              <h1 className="text-6xl font-serif text-mulberry-cream/90 tracking-tight">
                Mulberry
              </h1>
              <p className="text-sm italic text-mulberry-gold/50 font-medium tracking-wide">
                competitive trivia for the melancholic
              </p>
            </div>

            <div className="w-full space-y-8">
              {/* Difficulty */}
              <div className="space-y-3">
                <div className="text-[10px] uppercase tracking-[0.25em] text-mulberry-gold/40 text-center font-bold">
                  Difficulty
                </div>
                <DifficultySelector value={difficulty} onChange={setDifficulty} />
              </div>

              {/* Public toggle */}
              <div className="flex items-center justify-between px-4 py-3 bg-mulberry-900/40 rounded-2xl border border-mulberry-800">
                <span className="text-sm font-medium text-mulberry-cream/60">Public Match</span>
                <button
                  onClick={() => setIsPublic(!isPublic)}
                  className={`w-12 h-6 rounded-full transition-all duration-300 relative ${isPublic ? 'bg-mulberry-gold' : 'bg-mulberry-800'}`}
                  aria-label="Toggle public match"
                >
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-mulberry-cream transition-all duration-300 ${isPublic ? 'left-7' : 'left-1'}`} />
                </button>
              </div>

              {/* Error */}
              {error && (
                <div className="p-3 bg-red-900/20 border border-red-800/60 rounded-xl text-red-400 text-xs text-center">
                  {error}
                </div>
              )}

              {/* Actions */}
              <div className="space-y-3 pt-2">
                <button
                  id="create-match-btn"
                  onClick={handleCreateMatch}
                  disabled={loading}
                  className="w-full py-5 bg-mulberry-gold text-mulberry-950 font-bold text-sm rounded-2xl shadow-glow hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(197,163,88,0.35)] transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-mulberry-950/30 border-t-mulberry-950 rounded-full animate-spin" />
                      Creating Match...
                    </span>
                  ) : 'Create Match'}
                </button>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    id="browse-public-btn"
                    onClick={handleBrowsePublic}
                    className="py-4 bg-mulberry-800/40 text-mulberry-cream/70 text-sm font-medium rounded-xl border border-mulberry-800 hover:bg-mulberry-800/70 hover:text-mulberry-cream transition-all"
                  >
                    Browse Public
                  </button>
                  <button
                    id="join-by-code-btn"
                    onClick={() => setView('join')}
                    className="py-4 bg-mulberry-800/40 text-mulberry-cream/70 text-sm font-medium rounded-xl border border-mulberry-800 hover:bg-mulberry-800/70 hover:text-mulberry-cream transition-all"
                  >
                    Join by Code
                  </button>
                </div>
              </div>
            </div>

            <div className="text-[9px] text-mulberry-cream/15 uppercase tracking-[0.4em] pb-8">
              reddit exclusive · v0.1.0
            </div>
          </div>
        )}

        {/* ── JOIN BY CODE ──────────────────────────────────────────────── */}
        {view === 'join' && (
          <div className="w-full max-w-sm flex flex-col gap-6 py-10">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-serif text-mulberry-cream">Enter Match Code</h2>
              <button
                onClick={() => { setView('home'); setJoinCode(''); setJoinError(''); }}
                className="text-xs uppercase tracking-widest text-mulberry-gold/50 hover:text-mulberry-gold transition-colors"
              >
                Cancel
              </button>
            </div>

            <p className="text-sm text-mulberry-cream/40 -mt-2">
              Ask the host for their 4-digit code.
            </p>

            {/* Code input */}
            <div className="relative">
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
                placeholder="_ _ _ _"
                className="w-full text-center text-4xl font-serif tracking-[0.5em] py-6 px-4 bg-mulberry-900/60 border-2 border-mulberry-800 focus:border-mulberry-gold/60 rounded-2xl text-mulberry-cream/90 outline-none transition-all duration-200 placeholder:text-mulberry-cream/20"
              />
            </div>

            {(joinError || error) && (
              <div className="p-3 bg-red-900/20 border border-red-800/60 rounded-xl text-red-400 text-xs text-center">
                {joinError || error}
              </div>
            )}

            <button
              id="join-submit-btn"
              onClick={handleJoinSubmit}
              disabled={joinCode.length !== 4 || loading}
              className="w-full py-5 bg-mulberry-gold text-mulberry-950 font-bold rounded-2xl shadow-glow hover:scale-[1.02] transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-mulberry-950/30 border-t-mulberry-950 rounded-full animate-spin" />
                  Joining...
                </span>
              ) : 'Join Match →'}
            </button>
          </div>
        )}

        {/* ── BROWSE PUBLIC ─────────────────────────────────────────────── */}
        {view === 'browse' && (
          <div className="w-full max-w-sm space-y-5 py-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-serif text-mulberry-cream">Public Matches</h2>
              <button
                onClick={() => setView('home')}
                className="text-xs uppercase tracking-widest text-mulberry-gold/50 hover:text-mulberry-gold transition-colors"
              >
                Back
              </button>
            </div>

            <div className="space-y-3">
              {publicMatches.length > 0 ? (
                publicMatches.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => joinMatch(m.id)}
                    disabled={loading}
                    className="w-full p-4 bg-mulberry-900/60 border border-mulberry-800 rounded-xl flex items-center justify-between hover:border-mulberry-gold/40 hover:bg-mulberry-900 transition-all group disabled:opacity-50"
                  >
                    <div className="text-left">
                      <div className="text-sm font-medium text-mulberry-cream/90">{m.hostUsername}'s Match</div>
                      <div className="text-[10px] uppercase tracking-widest text-mulberry-gold/40 mt-0.5">
                        {m.difficulty} · code: {m.id}
                      </div>
                    </div>
                    <div className="text-xs text-mulberry-gold opacity-0 group-hover:opacity-100 transition-opacity shrink-0 pl-4">Join →</div>
                  </button>
                ))
              ) : (
                <div className="text-center py-16 text-mulberry-cream/20 italic text-sm space-y-2">
                  <div className="text-3xl">🫐</div>
                  <div>No public matches right now.</div>
                  <div className="text-xs text-mulberry-cream/10">Create one and invite a friend!</div>
                </div>
              )}
            </div>

            <button
              onClick={handleBrowsePublic}
              className="w-full py-3 text-xs text-mulberry-gold/40 hover:text-mulberry-gold/70 transition-colors uppercase tracking-widest"
            >
              ↻ Refresh
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
