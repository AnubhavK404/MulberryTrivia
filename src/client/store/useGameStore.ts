import { create } from 'zustand';
import { MatchState, Question, AppStats, Difficulty, RoundResultType } from '../../shared/types';

// ─── Types ────────────────────────────────────────────────────────────────────

interface GameState {
  // Game
  match: MatchState | null;
  currentQuestion: Omit<Question, 'correctIndex'> | null;
  stats: AppStats | null;
  loading: boolean;
  error: string | null;
  countdown: number | null;
  lastRoundResult: {
    winnerId: string | null;
    resultType: RoundResultType;
    correctAnswerIndex: number;
    correctAnswerText: string;
    scores: { host: number; guest: number };
    question: Question;
  } | null;

  // Identity
  userId: string;
  username: string;
   avatar: string | null;
  initialized: boolean; // false until DEVVIT_INIT (prod) or ready (local)
  isInitialSyncing: boolean; // true during handshake
  activeTab: 'home' | 'arena' | 'guide' | 'stats';
  
  // Local state
  answeredRoundId: number | null;

  // Setters
  setMatch: (match: MatchState | null) => void;
  setStats: (stats: AppStats) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setCountdown: (seconds: number | null) => void;
  setQuestion: (question: Omit<Question, 'correctIndex'> | null) => void;
  setRoundResult: (result: GameState['lastRoundResult']) => void;
  setUserInfo: (userId: string, username: string, avatar: string | null) => void;
  setUsername: (username: string) => void;
  setActiveTab: (tab: 'home' | 'arena' | 'guide' | 'stats') => void;
  resetGame: () => void;

  // API Actions
  createMatch: (difficulty: Difficulty, isPublic: boolean, isAi?: boolean) => Promise<void>;
  joinMatch: (matchId: string) => Promise<void>;
  listMatches: () => Promise<MatchState[]>;
  startRound: () => Promise<void>;
  submitAnswer: (answerIndex: number) => Promise<void>;
  fetchStats: () => Promise<void>;
  fetchMatch: (matchId: string) => Promise<void>;
  rematch: () => Promise<void>;
  quitMatch: () => Promise<void>;
}

// ─── Environment Detection ────────────────────────────────────────────────────

/** True when the React app is running inside Devvit's sandboxed webview iframe. */
const isInDevvitIframe = (): boolean => {
  try {
    return window.self !== window.top;
  } catch {
    return true; // Cross-origin access error means we're in an iframe
  }
};

// ─── Local Identity (for local dev only) ─────────────────────────────────────
// Uses sessionStorage so different tabs get different IDs, simulating two players.

const getLocalUserId = (): string => {
  try {
    let id = sessionStorage.getItem('mulberry_local_uid');
    if (!id) {
      id = 'user_' + Math.random().toString(36).substring(2, 11);
      sessionStorage.setItem('mulberry_local_uid', id);
    }
    return id;
  } catch {
    return 'user_' + Math.random().toString(36).substring(2, 11);
  }
};

// ─── API Bridge ───────────────────────────────────────────────────────────────
// Routes calls through postMessage in Devvit, or through fetch in local dev.

const callApi = async (method: string, path: string, body?: unknown): Promise<any> => {
  if (isInDevvitIframe()) {
    // ── Production: PostMessage Bridge ─────────────────────────────────────
    return new Promise((resolve, reject) => {
      const requestId = Math.random().toString(36).substring(2, 9);

      const handler = (event: MessageEvent) => {
        // Defensively unwrap potential Devvit envelope
        const data = event.data?.data ?? event.data;
        if (
          data?.type === 'API_RESPONSE' &&
          data?.payload?.requestId === requestId
        ) {
          window.removeEventListener('message', handler);
          clearTimeout(timeout);
          const { data: resData, status } = data.payload;
          if (status >= 400) {
            reject(new Error(resData?.message ?? `API Error ${status}`));
          } else {
            resolve(resData);
          }
        }
      };

      // 12 second timeout — generous for slow connections
      const timeout = setTimeout(() => {
        window.removeEventListener('message', handler);
        reject(new Error('Request timed out. Please try again.'));
      }, 12_000);

      window.addEventListener('message', handler);
      window.parent.postMessage(
        { type: 'API_REQUEST', payload: { method, path, body, requestId } },
        window.origin === 'null' ? '*' : window.origin
      );
    });
  }

  // ── Standalone/Render/Vercel: Direct fetch to API ──────────────────────────
  const userId = useGameStore.getState().userId;
  const baseUrl = import.meta.env.VITE_API_BASE_URL || '';
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-Local-User-ID': userId,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({ error: true, message: `HTTP ${res.status}` }));
  if (!res.ok) throw new Error(data?.message ?? `Server error: ${res.status}`);
  return data;
};

// ─── Store ────────────────────────────────────────────────────────────────────

export const useGameStore = create<GameState>((set, get) => ({
  match: null,
  currentQuestion: null,
  stats: null,
  loading: false,
  error: null,
  countdown: null,
  lastRoundResult: null,

  // In local dev, identity is ready immediately from sessionStorage.
  // In Devvit, we wait for the DEVVIT_INIT message from the host.
  userId: getLocalUserId(),
  username: 'Player',
  avatar: null,
  initialized: !isInDevvitIframe(),
  isInitialSyncing: isInDevvitIframe(),
  activeTab: 'home',
  answeredRoundId: null,

  // ── Primitives ──────────────────────────────────────────────────────────────
  setMatch: (match) => set({ match }),
  setStats: (stats) => set({ stats }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setCountdown: (seconds) => set({ countdown: seconds }),
  setQuestion: (question) => set({ currentQuestion: question, lastRoundResult: null, answeredRoundId: null }),
  setRoundResult: (result) => set({ lastRoundResult: result, currentQuestion: null }),

  setUserInfo: (userId, username, avatar) => {
    set({ userId, username, avatar, initialized: true, isInitialSyncing: false });
  },
  
  setUsername: (username: string) => set({ username }),

  setActiveTab: (activeTab) => set({ activeTab }),

  resetGame: () => {
    set({
      match: null,
      currentQuestion: null,
      lastRoundResult: null,
      countdown: null,
      error: null,
      loading: false,
    });
  },

  // ── API Actions ─────────────────────────────────────────────────────────────

  createMatch: async (difficulty, isPublic, isAi = false) => {
    const { username, avatar } = get();
    set({ loading: true, error: null });
    try {
      const data = await callApi('POST', '/api/create-match', { difficulty, isPublic, isAi, username, avatar });
      const match = data?.data?.match ?? data?.match;
      if (!match) throw new Error('Server returned no match data.');
      set({ match });
    } catch (err: any) {
      set({ error: err.message ?? 'Failed to create match.' });
    } finally {
      set({ loading: false });
    }
  },

  joinMatch: async (matchId) => {
    const { username, avatar } = get();
    set({ loading: true, error: null });
    try {
      const data = await callApi('POST', '/api/join-match', { matchId, username, avatar });
      const match = data?.data?.match ?? data?.match;
      if (!match) throw new Error('Server returned no match data.');
      if (match.guestId) match.status = 'countdown';
      set({ match });
    } catch (err: any) {
      set({ error: err.message ?? 'Failed to join match.' });
    } finally {
      set({ loading: false });
    }
  },

  listMatches: async () => {
    try {
      const data = await callApi('GET', '/api/list-matches');
      return data?.data?.matches ?? data?.matches ?? [];
    } catch {
      return [];
    }
  },

  fetchMatch: async (matchId) => {
    try {
      const data = await callApi('GET', `/api/match/${matchId}`);
      const incoming = data?.data?.match;
      if (!incoming) return;
      const current = get().match;
      const changed =
        !current ||
        current.status !== incoming.status ||
        current.guestId !== incoming.guestId ||
        current.round !== incoming.round;
      if (changed) set({ match: incoming });
    } catch {
      // Background resync — fail silently
    }
  },

  startRound: async () => {
    const { match, userId } = get();
    if (!match || match.hostId !== userId) return; 
    set({ loading: true, error: null });
    try {
      const data = await callApi('POST', '/api/start-round', { matchId: match.id });
      const question = data?.data?.question;
      const updatedMatch = data?.data?.match;
      
      // Calibrated sync: Ensure question and match round are perfectly aligned before update
      if (updatedMatch && question) {
        set({ 
          match: updatedMatch, 
          currentQuestion: question, 
          lastRoundResult: null,
          answeredRoundId: null 
        });
      }
    } catch (err: any) {
      set({ error: err.message ?? 'Failed to start round.' });
    } finally {
      set({ loading: false });
    }
  },

  submitAnswer: async (answerIndex) => {
    const { match, currentQuestion, answeredRoundId } = get();
    if (!match || !currentQuestion) return;
    
    // Prevent double submission locally
    if (answeredRoundId === match.round) {
      console.warn('Already submitted answer for this round locally.');
      return;
    }
    
    set({ answeredRoundId: match.round });

    try {
      const data = await callApi('POST', '/api/submit-answer', {
        matchId: match.id,
        questionId: currentQuestion.id,
        answerIndex,
      });
      const updatedMatch = data?.data?.match ?? data?.match;
      if (updatedMatch) {
        set({ match: updatedMatch });
      }
    } catch (err: any) {
      console.error('[Mulberry] submitAnswer failed:', err.message);
      // On failure, allow retrying (although usually the round is over anyway)
      set({ answeredRoundId: null });
    }
  },

  fetchStats: async () => {
    try {
      const data = await callApi('GET', '/api/stats');
      const stats = data?.data ?? data;
      if (stats && typeof stats === 'object') set({ stats, error: null });
    } catch {
      // Stats are non-critical
    }
  },

  rematch: async () => {
    const { match } = get();
    if (!match) return;
    set({ loading: true, error: null });
    try {
      const data = await callApi('POST', '/api/rematch', { matchId: match.id });
      const updatedMatch = data?.data?.match ?? data?.match;
      if (!updatedMatch) throw new Error('Rematch failed — no match returned.');
      // Reset all game-phase state and apply the fresh match
      set({
        match: updatedMatch,
        currentQuestion: null,
        lastRoundResult: null,
        answeredRoundId: null,
      });
    } catch (err: any) {
      set({ error: err.message ?? 'Failed to start rematch.' });
    } finally {
      set({ loading: false });
    }
  },

  quitMatch: async () => {
    const { match } = get();
    if (!match) return;
    try {
      await callApi('POST', '/api/quit-match', { matchId: match.id });
    } catch (err) {
      console.error('[Mulberry] quitMatch failed:', err);
    }
  },
}));
