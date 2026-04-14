import React from 'react';
import { motion } from 'framer-motion';

export const GuideScreen: React.FC = () => {
  const rules = [
    { title: 'Best of 15', desc: 'First to reach the score threshold wins the match.', accent: 'mulberry' },
    { title: 'Speed Counts', desc: 'If both answer correctly, the fastest player scores the point.', accent: 'devvit' },
    { title: 'Stay Sharp', desc: 'Accuracy and velocity are equally critical in real-time.', accent: 'mulberry' },
    { title: 'Tie Rules', desc: 'A draw occurs if both answer incorrectly or at the exact same millisecond.', accent: 'devvit' },
    { title: 'Continuous play', desc: 'Matches flow instantly from one round to the next for maximum speed.', accent: 'mulberry' },
  ];

  return (
    <div className="flex-1 flex flex-col p-4 md:p-8 space-y-6 h-full overflow-hidden">
      <div className="space-y-1">
        <h2 className="text-3xl font-black text-devvit-black tracking-tight">How to Play</h2>
        <p className="text-[10px] text-devvit-orange uppercase tracking-[0.2em] font-black">Arena Guidelines</p>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto pr-2 pb-4 scroll-smooth">
        {rules.map((rule, i) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            key={i}
            className="p-5 rounded-3xl space-y-2 border border-devvit-lightGray bg-devvit-offWhite shadow-sm hover:shadow-md transition-shadow"
          >
            <h3 className="font-black text-sm uppercase tracking-wider text-devvit-black">{rule.title}</h3>
            <p className="text-xs text-devvit-gray leading-relaxed font-medium">{rule.desc}</p>
          </motion.div>
        ))}
      </div>

      <div className="p-4 bg-white border border-devvit-lightGray rounded-3xl flex items-center gap-4 shadow-sm mt-auto">
        <div className="w-10 h-10 rounded-xl bg-devvit-lightGray flex items-center justify-center flex-shrink-0">
          <svg className="w-5 h-5 text-devvit-orange" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-[10px] text-devvit-gray leading-relaxed font-bold">
          Built with care by <span className="text-devvit-orange font-black">u/anubhavss</span>. New modules deploying soon.
        </p>
      </div>
    </div>
  );
};
