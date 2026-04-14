import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useGameStore } from './store/useGameStore';
import { useRealtime } from './components/hooks/useRealtime';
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
    className="h-full w-full flex flex-col items-center"
  >
    <div className="w-full max-w-7xl mx-auto h-full flex flex-col relative">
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
      <div className="w-full h-screen bg-devvit-gradient flex flex-col items-center justify-center p-6 text-center shadow-inner">
        <div className="relative mb-8">
          {/* Outer Ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="w-28 h-28 rounded-full border border-devvit-orange/30 flex items-center justify-center bg-white shadow-card"
          >
            <div className="w-3 h-3 bg-devvit-orange rounded-full absolute -top-1.5 shadow-glow-orange" />
          </motion.div>

          {/* Inner Glow + Logo */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 bg-devvit-orange/10 rounded-full blur-md animate-pulse" />
            <img src={logo} alt="Mulberry" className="absolute w-16 h-16 object-contain" />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="space-y-2 bg-white px-8 py-4 rounded-3xl shadow-soft border border-devvit-lightGray"
        >
          <h1 className="text-devvit-black text-xl font-bold tracking-tight">Authenticating</h1>
          <p className="text-devvit-gray text-xs uppercase tracking-widest font-medium max-w-[200px] mx-auto leading-relaxed">
            Verifying Reddit Identity
          </p>
        </motion.div>

        {/* Bottom subtle progress line */}
        <div className="absolute bottom-12 w-32 h-1.5 bg-devvit-lightGray rounded-full overflow-hidden">
          <motion.div
            animate={{ x: ['-100%', '100%'] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="w-full h-full bg-devvit-orange rounded-full"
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
    <div className="w-full h-screen bg-white selection:bg-devvit-orange/30 flex flex-col relative overflow-hidden text-devvit-black">
      {/* Premium Ambient Gradients */}
      <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[50%] bg-devvit-orange/10 rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="fixed bottom-0 right-0 w-[40%] h-[40%] bg-devvit-gradient opacity-5 rounded-full blur-[100px] pointer-events-none z-0" />

      {/* When matching, top bar handled differently, but here we show it normally */}
      <TopStatusBar />
      
      <div className="flex-1 overflow-y-auto relative z-10 w-full">
        <AnimatePresence mode="wait">
          <RouteTransition keyName={match ? (match.status + (lastRoundResult ? '.result' : '')) : activeTab}>
            {renderScreen()}
          </RouteTransition>
        </AnimatePresence>
      </div>
    </div>
  );
};
