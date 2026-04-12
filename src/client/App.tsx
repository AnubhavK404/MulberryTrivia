import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useGameStore } from './store/useGameStore';
import { useRealtime } from './hooks/useRealtime';
import { HomeScreen } from './screens/HomeScreen';
import { LobbyScreen } from './screens/LobbyScreen';
import { CountdownScreen } from './screens/CountdownScreen';
import { QuestionScreen } from './screens/QuestionScreen';
import { RoundResultScreen } from './screens/RoundResultScreen';
import { WinnerScreen } from './screens/WinnerScreen';
import { ArenaScreen } from './screens/ArenaScreen';
import { GuideScreen } from './screens/GuideScreen';
import { StatsScreen } from './screens/StatsScreen';
import { TopStatusBar } from './components/TopStatusBar';
import logo from './assets/logo.png';

// ── Animation Wrapper Component ──────────────────────────────────────────────
const RouteTransition: React.FC<{ keyName: string; children: React.ReactNode }> = ({ keyName, children }) => (
  <motion.div
    key={keyName}
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    className="min-h-full w-full flex flex-col items-center"
  >
    <div className="w-full max-w-4xl mx-auto min-h-full flex flex-col shadow-2xl relative">
      {children}
    </div>
  </motion.div>
);

export const App: React.FC = () => {
  const match = useGameStore((s) => s.match);
  const currentQuestion = useGameStore((s) => s.currentQuestion);
  const lastRoundResult = useGameStore((s) => s.lastRoundResult);
  const initialized = useGameStore((s) => s.initialized);
  const setUserInfo = useGameStore((s) => s.setUserInfo);
  const activeTab = useGameStore((s) => s.activeTab);

  // ── Step 1: Signal to the Devvit host that the webview is ready ─────────────
  useEffect(() => {
    if (window.self !== window.top) {
      window.parent.postMessage({ type: 'WEBVIEW_READY' }, '*');
    }
  }, []);

  // ── Step 2: Listen for messages from the Devvit host ────────────────────────
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const data = event.data?.data ?? event.data;
      if (!data || typeof data !== 'object') return;

      if (data.type === 'DEVVIT_INIT') {
        const { userId, username, avatar } = data.payload ?? {};
        if (userId) setUserInfo(userId, username ?? 'Redditor', avatar ?? null);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [setUserInfo]);

  // ── Connect realtime when in a match ────────────────────────────────────────
  useRealtime(match?.id ?? null);

  // ── Loading screen while awaiting Devvit identity ───────────────────────────
  if (!initialized) {
    return (
      <div className="w-full h-screen bg-spotify-gradient flex flex-col items-center justify-center p-6 text-center">
        <div className="relative mb-8">
          {/* Outer Ring */}
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="w-28 h-28 rounded-full border border-mulberry-500/20 flex items-center justify-center"
          >
            <div className="w-2 h-2 bg-mulberry-400 rounded-full absolute -top-1 shadow-glow-purple" />
          </motion.div>
          
          {/* Inner Glow + Logo */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 bg-mulberry-500/10 rounded-full blur-xl animate-pulse" />
            <img src={logo} alt="Mulberry" className="absolute w-16 h-16 object-contain drop-shadow-[0_0_15px_rgba(168,85,247,0.3)]" />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="space-y-2"
        >
          <h1 className="text-spotify-cream text-lg font-medium tracking-tight">Authenticating</h1>
          <p className="text-spotify-cream/40 text-[10px] uppercase tracking-[0.4em] font-light max-w-[200px] mx-auto leading-loose">
            Verifying Reddit Identity
          </p>
        </motion.div>

        {/* Bottom subtle progress line */}
        <div className="absolute bottom-12 w-24 h-[1px] bg-spotify-cream/5 overflow-hidden">
          <motion.div 
            animate={{ x: [-100, 100] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="w-full h-full bg-gradient-to-r from-mulberry-500/60 to-spotify-gold/40 shadow-glow-purple"
          />
        </div>
      </div>
    );
  }

  // ── Screen Router ────────────────────────────────────────────────────────────
  const renderScreen = () => {
    // During an active match, we ignore tabs to prevent leaving the game accidentally
    const isInGame = match && (match.status === 'playing' || match.status === 'countdown');
    
    if (isInGame) {
      if (lastRoundResult) return <RoundResultScreen />;
      if (currentQuestion) return <QuestionScreen />;
      return <CountdownScreen />;
    }

    if (match) {
       if (match.status === 'waiting') return <LobbyScreen />;
       if (match.status === 'finished') return <WinnerScreen />;
    }

    // Default: Return screen based on active tab
    switch (activeTab) {
      case 'home': return <HomeScreen />;
      case 'arena': return <ArenaScreen />;
      case 'guide': return <GuideScreen />;
      case 'stats': return <StatsScreen />;
      default: return <HomeScreen />;
    }
  };

  const isMatchActive = match && (match.status === 'playing' || match.status === 'countdown');

  return (
    <div className="w-full min-h-screen bg-spotify-950 selection:bg-spotify-gold/30 flex flex-col relative overflow-y-auto">
      {/* Mulberry ambient glow — top-center purple accent */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-mulberry-glow pointer-events-none z-0" />
      
      {!isMatchActive && <TopStatusBar />}
      <AnimatePresence mode="wait">
        <RouteTransition keyName={match ? (match.status + (lastRoundResult?'.result':'')) : activeTab}>
          {renderScreen()}
        </RouteTransition>
      </AnimatePresence>

    </div>
  );
};
