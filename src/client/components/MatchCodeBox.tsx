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
    <div className="flex flex-col items-center gap-2 p-6 bg-white rounded-3xl border border-devvit-lightGray shadow-sm relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-devvit-orange" />
      <div className="text-xs uppercase tracking-widest text-devvit-gray font-black">Room Code</div>
      <div 
        onClick={copyToClipboard}
        className="text-4xl font-black tracking-[0.3em] text-devvit-black cursor-pointer hover:text-devvit-orange transition-colors duration-300 py-2 pl-2 border-b-2 border-dashed border-devvit-lightGray"
      >
        {code}
      </div>
      <div className="text-[10px] text-devvit-gray font-bold italic mt-1">Tap code to copy</div>
    </div>
  );
};
