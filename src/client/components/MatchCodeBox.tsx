import React from 'react';

interface MatchCodeBoxProps {
  code: string;
}

export const MatchCodeBox: React.FC<MatchCodeBoxProps> = ({ code }) => {
  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
    // Simple feedback could be added here
  };

  return (
    <div className="flex flex-col items-center gap-2 p-6 bg-mulberry-900/80 rounded-2xl border border-mulberry-800 shadow-soft">
      <div className="text-xs uppercase tracking-widest text-mulberry-gold/60 font-medium">Match Code</div>
      <div 
        onClick={copyToClipboard}
        className="text-4xl font-serif tracking-[0.2em] text-mulberry-cream cursor-pointer hover:text-mulberry-gold transition-colors duration-300"
      >
        {code}
      </div>
      <div className="text-[10px] text-mulberry-cream/30 italic">Click to copy</div>
    </div>
  );
};
