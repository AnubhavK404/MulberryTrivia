import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { DifficultySelector } from '../components/DifficultySelector';
import { MatchList } from '../components/MatchList';
import { Difficulty } from '../../shared/types';
import logo from '../assets/logo.png';

// Framer Motion variants with a safe transition shape that satisfies TS types
const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export const HomeScreen: React.FC = () => {
  const { username, createMatch, joinMatch, loading, setUsername, setActiveTab } = useGameStore();
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [isPublic, setIsPublic] = useState(true);
  const [localView, setLocalView] = useState<'home' | 'join'>('home');

  const handleCreateMatch = async () => {
    if (!username.trim()) return;
    await createMatch(difficulty, isPublic);
  };

  return (
    <div className="flex flex-col flex-1 bg-white w-full h-full min-h-screen">
      <div className="flex-1 w-full flex flex-col items-center py-4 lg:py-8 px-4 overflow-y-auto">
        <div className="w-full max-w-7xl lg:grid lg:grid-cols-12 lg:gap-8 items-start">
          
          {/* COLUMN 1: SIDEBAR */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            className="hidden lg:flex lg:col-span-3 flex-col gap-4 sticky top-0"
          >
            <div className="bg-devvit-offWhite p-6 rounded-3xl border border-devvit-lightGray shadow-sm space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-devvit-black flex items-center justify-center text-xl font-black text-white shadow-md">
                   {username?.[0]?.toUpperCase() || 'P'}
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-black text-devvit-black truncate leading-tight">{username || 'Player'}</h2>
                  <p className="text-[10px] text-devvit-orange uppercase font-black tracking-widest opacity-80">Online & Ready</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="px-3 py-4 bg-white rounded-2xl border border-devvit-lightGray/50 text-center shadow-sm">
                  <p className="text-xl font-black text-devvit-black leading-none mb-1">0</p>
                  <p className="text-[8px] text-devvit-gray uppercase font-black tracking-wider">Matches</p>
                </div>
                <div className="px-3 py-4 bg-white rounded-2xl border border-devvit-lightGray/50 text-center shadow-sm">
                  <p className="text-xl font-black text-devvit-black leading-none mb-1">0%</p>
                  <p className="text-[8px] text-devvit-gray uppercase font-black tracking-wider">Victory</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-devvit-lightGray shadow-sm flex flex-col items-center justify-center text-center gap-4 relative overflow-hidden group">
              <div className="absolute inset-x-0 bottom-0 h-1 bg-devvit-orange opacity-20" />
              <div className="w-10 h-10 rounded-full bg-devvit-offWhite flex items-center justify-center">
                 <svg className="w-5 h-5 text-devvit-orange" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
              </div>
              <div className="space-y-1">
                <h3 className="text-[11px] font-black text-devvit-black uppercase tracking-widest px-4">Season Rankings</h3>
                <span className="inline-block text-[9px] text-devvit-orange font-black uppercase tracking-widest px-3 py-1 bg-devvit-lightOrange/20 rounded-full border border-devvit-orange/10">Coming Soon</span>
              </div>
              <p className="text-[9px] text-devvit-gray font-bold opacity-40 uppercase">Global Stats Locked</p>
            </div>
          </motion.div>

          {/* COLUMN 2: MAIN ACTION */}
          <div className="col-span-1 lg:col-span-6 flex flex-col items-center w-full min-h-[500px]">
            <AnimatePresence mode="wait">
              {localView === 'home' ? (
                <motion.div
                  key="home" variants={fadeUp} initial="hidden" animate="visible" exit={{ opacity: 0, y: -10 }}
                  className="w-full flex flex-col gap-6 items-stretch max-w-lg mx-auto"
                >
                  <div className="text-center space-y-4 pt-4">
                    <div className="relative inline-block mb-2">
                      <div className="absolute inset-[-20%] bg-devvit-orange blur-[30px] rounded-full opacity-20 animate-pulse" />
                      <img src={logo} alt="Mulberry Logo" className="w-20 h-20 md:w-24 md:h-24 object-contain relative z-10" />
                    </div>
                    <div className="space-y-1 relative z-10">
                      <h1 className="text-4xl md:text-5xl font-black text-devvit-black tracking-tighter leading-none uppercase">Mulberry</h1>
                      <p className="text-[10px] uppercase font-black text-devvit-orange tracking-[0.3em] leading-none">Real-Time Competition</p>
                    </div>
                  </div>

                  <div className="w-full space-y-5 bg-devvit-offWhite p-3 rounded-3xl border border-devvit-lightGray/50 shadow-sm relative">
                    <div className="w-full space-y-2 bg-white px-5 py-4 rounded-2xl border border-devvit-lightGray shadow-inner">
                      <div className="text-[9px] uppercase tracking-widest text-devvit-gray font-black">Display Name</div>
                      <input
                        type="text" value={username} maxLength={12}
                        onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9\s]/g, '').slice(0, 12))}
                        placeholder="Your name..."
                        className="w-full bg-transparent text-devvit-black outline-none font-black text-2xl text-center"
                      />
                    </div>

                    <div className="space-y-1 px-1">
                      <div className="text-[9px] uppercase tracking-widest text-devvit-gray font-black px-4">Level</div>
                      <DifficultySelector value={difficulty} onChange={setDifficulty} />
                    </div>

                    <div className="flex items-center justify-between px-6 py-4 bg-white rounded-2xl border border-devvit-lightGray shadow-sm text-xs">
                      <div className="font-black text-devvit-black uppercase tracking-wider text-[10px]">Public Visibility</div>
                      <button
                        onClick={() => setIsPublic(!isPublic)}
                        className={`w-12 h-7 rounded-full transition-all duration-300 relative p-1 ${isPublic ? 'bg-devvit-orange' : 'bg-devvit-lightGray'}`}
                      >
                        <div className={`w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300 ${isPublic ? 'translate-x-5' : 'translate-x-0'}`} />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                        <button
                          onClick={handleCreateMatch} disabled={loading}
                          className="col-span-2 py-5 bg-devvit-orange text-white font-black text-xl rounded-2xl shadow-lg active:scale-95 transition-all uppercase tracking-widest disabled:opacity-50"
                        >
                          {loading ? 'CALIBRATING...' : 'Ignite Arena'}
                        </button>
                        <button 
                          onClick={() => setLocalView('join')} 
                          className="py-4 bg-white text-devvit-black text-[10px] font-black uppercase tracking-widest rounded-2xl border border-devvit-lightGray hover:bg-devvit-offWhite shadow-sm active:scale-95"
                        >
                          Join Code
                        </button>
                        <button
                          onClick={() => setActiveTab('arena')}
                          className="py-4 bg-devvit-black text-white font-black text-[10px] uppercase tracking-widest rounded-2xl shadow-sm active:scale-95 hover:bg-black/90 lg:hidden"
                        >
                          Browse Arenas
                        </button>
                        <button
                          onClick={() => createMatch(difficulty, false, true)} disabled={loading}
                          className="py-4 bg-white text-devvit-black font-black text-[10px] uppercase tracking-widest rounded-2xl border border-devvit-lightGray shadow-sm active:scale-95 hover:bg-devvit-offWhite disabled:opacity-50"
                        >
                          Practice vs AI
                        </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                   key="join" variants={fadeUp} initial="hidden" animate="visible" exit={{ opacity: 0, y: -10 }}
                   className="w-full max-w-sm mx-auto flex flex-col gap-6"
                >
                   <div className="text-center pt-10">
                      <h2 className="text-3xl font-black text-devvit-black uppercase tracking-tighter mb-1">Enter code</h2>
                      <p className="text-[10px] font-black text-devvit-gray uppercase tracking-widest">Connect to a live arena</p>
                   </div>
                   <div className="bg-devvit-offWhite p-6 rounded-3xl border border-devvit-lightGray shadow-sm space-y-4">
                      <input 
                        type="text" placeholder="####" maxLength={4}
                        className="w-full py-6 text-center text-4xl font-black text-devvit-orange bg-white border border-devvit-lightGray rounded-2xl focus:border-devvit-orange outline-none shadow-inner tracking-[0.5em]"
                        onChange={(e) => {
                          if (e.target.value.length === 4) joinMatch(e.target.value);
                        }}
                      />
                      <button onClick={() => setLocalView('home')} className="w-full text-[10px] font-black uppercase tracking-widest text-devvit-gray hover:text-devvit-black">Cancel</button>
                   </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* COLUMN 3: PUBLIC LOBBIES */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
            className="hidden lg:flex lg:col-span-3 flex-col gap-4 sticky top-0"
          >
            <div className="bg-devvit-offWhite p-6 rounded-[2.5rem] border border-devvit-lightGray shadow-sm h-[480px] flex flex-col">
              <div className="flex justify-between items-center mb-5 border-b border-devvit-lightGray/50 pb-3 mx-1">
                <h3 className="font-black text-devvit-black uppercase tracking-widest text-[10px]">Active Arenas</h3>
                <div className="w-4 h-4 rounded-full border border-devvit-orange flex items-center justify-center animate-spin">
                   <div className="w-1 h-1 bg-devvit-orange rounded-full" />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto pr-1">
                <MatchList onJoin={(match) => joinMatch(match.id)} />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
