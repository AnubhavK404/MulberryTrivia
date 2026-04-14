import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { MatchState } from '../../shared/types';

interface MatchListProps {
  onJoin: (match: MatchState) => void;
}

export const MatchList: React.FC<MatchListProps> = ({ onJoin }) => {
  const { listMatches, loading } = useGameStore();
  const [matches, setMatches] = useState<MatchState[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchMatches = async () => {
    setRefreshing(true);
    const result = await listMatches();
    setMatches(result);
    setRefreshing(false);
  };

  useEffect(() => {
    fetchMatches();
    const interval = setInterval(fetchMatches, 10000);
    return () => clearInterval(interval);
  }, []);

  if (matches.length === 0 && !loading && !refreshing) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center space-y-4 opacity-40">
        <svg className="w-12 h-12 text-devvit-gray" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <p className="text-[10px] font-black uppercase tracking-widest text-devvit-gray">
          No active matches found.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {matches.map((match) => (
        <button
          key={match.id}
          onClick={() => onJoin(match)}
          className="w-full p-4 bg-devvit-offWhite hover:bg-white border border-devvit-lightGray rounded-2xl transition-all group text-left flex items-center justify-between"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1">
               <span className="text-[8px] font-black uppercase tracking-widest text-devvit-orange px-2 py-0.5 bg-devvit-lightOrange/20 rounded-full">{match.difficulty}</span>
               <span className="text-[8px] font-black uppercase tracking-widest text-devvit-gray">ID: {match.id}</span>
            </div>
            <p className="text-sm font-black text-devvit-black truncate">{match.hostUsername}'s Arena</p>
          </div>
          <div className="flex items-center gap-2">
             <div className="flex -space-x-2">
                <div className="w-6 h-6 rounded-full bg-devvit-orange border-2 border-white flex items-center justify-center text-[10px] text-white font-black">{match.hostUsername?.[0]}</div>
                <div className="w-6 h-6 rounded-full bg-devvit-lightGray border-2 border-white flex items-center justify-center text-[10px] text-devvit-gray font-black">?</div>
             </div>
             <svg className="w-4 h-4 text-devvit-orange translate-x-1 group-hover:translate-x-2 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
             </svg>
          </div>
        </button>
      ))}
      {refreshing && (
        <div className="text-center py-2">
           <span className="text-[8px] font-black text-devvit-gray uppercase tracking-widest animate-pulse">Scanning Arena...</span>
        </div>
      )}
    </div>
  );
};
