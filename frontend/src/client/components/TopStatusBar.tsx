import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import logo from '../assets/logo.png';

export const TopStatusBar: React.FC = () => {
  const { activeTab, setActiveTab, match, resetGame } = useGameStore();

  const isAtHome = activeTab === 'home';
  const isInMatch = match !== null && match.status !== 'waiting' && match.status !== 'finished';
  const isLobby = match?.status === 'waiting';
  const isFinished = match?.status === 'finished';

  const canGoBack = !isAtHome || isLobby || isFinished;

  const handleBack = () => {
    if (isInMatch || isLobby || isFinished) {
      resetGame();
    }
    setActiveTab('home');
  };

  const tabs = [
    { id: 'home', label: 'Home', icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    )},
    { id: 'arena', label: 'Arena', icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    )},
    { id: 'guide', label: 'Guide', icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    )},
    { id: 'stats', label: 'Stats', icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    )},
  ] as const;

  const showNav = !match || match.status === 'waiting' || match.status === 'finished';

  return (
    <div className="flex justify-between items-center px-4 py-2 bg-spotify-950/90 backdrop-blur-xl border-b border-white/5 sticky top-0 z-50 overflow-hidden min-h-[56px]">
      {/* Left: Back or Logo */}
      <div className="flex items-center w-20">
        {canGoBack ? (
          <button 
            onClick={handleBack}
            className="flex items-center gap-1.5 text-spotify-cream hover:text-spotify-gold transition-colors group px-2 py-1 -ml-2"
          >
            <svg className="w-4 h-4 transform group-active:scale-90 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-[10px] font-bold uppercase tracking-widest opacity-60 group-hover:opacity-100">Back</span>
          </button>
        ) : (
          <img src={logo} alt="Berry" className="w-8 h-8 object-contain brightness-125 ml-1" />
        )}
      </div>

      {/* Center: Navigation Tabs (only shown when not in active game) */}
      <div className="flex-1 flex justify-center">
        {showNav && (
          <div className="flex bg-white/5 rounded-full p-1 gap-1 border border-white/5">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`relative px-4 py-1.5 rounded-full transition-all flex items-center gap-2 ${
                    isActive ? 'text-spotify-cream font-bold' : 'text-spotify-gray hover:text-spotify-cream'
                  }`}
                >
                  {tab.icon}
                  <span className="text-[10px] uppercase tracking-widest hidden sm:inline">{tab.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="active-pill-top"
                      className="absolute inset-0 bg-gradient-to-r from-mulberry-600/20 to-spotify-gold/20 rounded-full -z-10 border border-white/10"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Right: Space or Logo (if not on left) */}
      <div className="flex items-center justify-end w-20">
        {canGoBack && (
          <img src={logo} alt="Berry" className="w-6 h-6 object-contain opacity-40 grayscale group-hover:grayscale-0 transition-all" />
        )}
      </div>
    </div>
  );
};
