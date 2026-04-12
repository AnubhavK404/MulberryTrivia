import React from 'react';
import { motion } from 'framer-motion';

export const GuideScreen: React.FC = () => {
  const rules = [
    { title: 'Best of 15', desc: 'First to win 8 rounds takes the match.', accent: 'mulberry' },
    { title: 'Speed Matters', desc: 'If both players are correct, the fastest response wins the point.', accent: 'green' },
    { title: 'Precision Pays', desc: 'Accuracy is key. One wrong move can cost you the match.', accent: 'mulberry' },
    { title: 'Draw Rounds', desc: 'If both players answer wrong or tie on time, no points are given.', accent: 'green' },
    { title: 'Instant Rematch', desc: 'After a match ends, challenge your opponent again instantly with fresh questions.', accent: 'mulberry' },
  ];

  return (
    <div className="flex-1 flex flex-col p-8 pt-12 space-y-8 overflow-y-auto pb-32">
      <div className="space-y-2">
        <h2 className="text-3xl font-black text-spotify-cream">How to Play</h2>
        <p className="text-xs text-mulberry-400 uppercase tracking-widest font-bold">The Rules of Engagement</p>
      </div>

      <div className="space-y-4">
        {rules.map((rule, i) => (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            key={i} 
            className={`p-5 rounded-2xl space-y-2 ${
              rule.accent === 'mulberry'
                ? 'bg-mulberry-950/40 border border-mulberry-800/30'
                : 'bg-white/5 border border-white/5'
            }`}
          >
            <h3 className={`font-bold text-sm tracking-wide ${
              rule.accent === 'mulberry' ? 'text-mulberry-400' : 'text-spotify-gold'
            }`}>{rule.title}</h3>
            <p className="text-xs text-spotify-gray leading-relaxed">{rule.desc}</p>
          </motion.div>
        ))}
      </div>

      <div className="p-5 bg-gradient-to-r from-mulberry-950/40 to-spotify-gold/5 border border-mulberry-700/20 rounded-2xl flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-mulberry-500/10 flex items-center justify-center flex-shrink-0">
          <svg className="w-5 h-5 text-mulberry-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-[10px] text-mulberry-300/60 leading-normal">
          Built with care by <span className="text-mulberry-400 font-bold">u/anubhavss</span>. More game modes and features are on the way.
        </p>
      </div>
    </div>
  );
};
