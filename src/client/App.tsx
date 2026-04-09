import React, { useEffect } from 'react';
import { useGameStore } from './store/useGameStore';
import { useRealtime } from './hooks/useRealtime';
import { HomeScreen } from './screens/HomeScreen';
import { LobbyScreen } from './screens/LobbyScreen';
import { CountdownScreen } from './screens/CountdownScreen';
import { QuestionScreen } from './screens/QuestionScreen';
import { RoundResultScreen } from './screens/RoundResultScreen';
import { WinnerScreen } from './screens/WinnerScreen';

export const App: React.FC = () => {
  const { match, currentQuestion, lastRoundResult, initialized, setUserInfo } = useGameStore();

  // ── Step 1: Signal to the Devvit host that the webview is ready ─────────────
  useEffect(() => {
    if (window.self !== window.top) {
      // We're inside an iframe — this is the Devvit environment.
      // Send WEBVIEW_READY to trigger the server's DEVVIT_INIT response.
      window.parent.postMessage({ type: 'WEBVIEW_READY' }, '*');
    }
  }, []);

  // ── Step 2: Listen for messages from the Devvit host ────────────────────────
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Defensively unwrap Devvit's potential message envelope
      const data = event.data?.data ?? event.data;
      if (!data || typeof data !== 'object') return;

      if (data.type === 'DEVVIT_INIT') {
        const { userId, username } = data.payload ?? {};
        if (userId) setUserInfo(userId, username ?? 'Redditor');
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
      <div className="w-full min-h-screen bg-mulberry-950 flex flex-col items-center justify-center gap-5">
        <div className="relative">
          <div className="w-14 h-14 border-4 border-mulberry-gold/10 border-t-mulberry-gold rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-3 h-3 bg-mulberry-gold/30 rounded-full animate-pulse" />
          </div>
        </div>
        <p className="text-[10px] uppercase tracking-[0.4em] text-mulberry-gold/30 font-medium">
          Connecting to Reddit...
        </p>
      </div>
    );
  }

  // ── Screen Router ────────────────────────────────────────────────────────────
  const renderScreen = () => {
    if (!match) return <HomeScreen />;

    switch (match.status) {
      case 'waiting':
        return <LobbyScreen />;
      case 'countdown':
        return <CountdownScreen />;
      case 'playing':
        if (lastRoundResult) return <RoundResultScreen />;
        if (currentQuestion) return <QuestionScreen />;
        // Host is fetching the next round, guest is waiting
        return (
          <div className="flex flex-col h-screen items-center justify-center gap-5 bg-mulberry-950 p-8 text-center">
            <div className="w-12 h-12 border-4 border-mulberry-gold/20 border-t-mulberry-gold rounded-full animate-spin" />
            <p className="text-xs italic text-mulberry-cream/30 animate-pulse">
              Loading next round...
            </p>
          </div>
        );
      case 'finished':
        return <WinnerScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <div className="w-full min-h-screen max-w-md mx-auto bg-mulberry-950 selection:bg-mulberry-gold/30 flex flex-col relative">
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        {renderScreen()}
      </div>
    </div>
  );
};
