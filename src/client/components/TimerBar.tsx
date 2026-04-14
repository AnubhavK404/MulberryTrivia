import React, { useEffect, useState } from 'react';

interface TimerBarProps {
  duration: number;
  onTimeout?: () => void;
  isActive: boolean;
}

export const TimerBar: React.FC<TimerBarProps> = ({ duration, onTimeout, isActive }) => {
  const [timeLeft, setTimeLeft] = useState(duration);

  useEffect(() => {
    if (!isActive) {
      setTimeLeft(duration);
      return;
    }

    if (timeLeft <= 0) {
      onTimeout?.();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 0.1));
    }, 100);

    return () => clearInterval(timer);
  }, [timeLeft, isActive, duration, onTimeout]);

  const percentage = (timeLeft / duration) * 100;
  
  // Dynamic color logic: Green -> Yellow -> Red
  let barColor = 'bg-green-500'; // Default
  if (percentage < 30) {
    barColor = 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.5)]';
  } else if (percentage < 60) {
    barColor = 'bg-yellow-400 shadow-[0_0_12px_rgba(250,204,21,0.5)]';
  } else {
    barColor = 'bg-green-500 shadow-[0_0_12px_rgba(34,197,94,0.5)]';
  }

  return (
    <div className="w-full h-2 bg-devvit-lightGray rounded-full overflow-hidden shadow-inner">
      <div 
        className={`h-full ${barColor} transition-all duration-100 ease-linear rounded-full`}
        style={{ width: `${Math.max(0, percentage)}%` }}
      />
    </div>
  );
};
