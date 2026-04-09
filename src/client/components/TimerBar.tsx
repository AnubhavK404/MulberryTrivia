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
  let barColor = 'bg-mulberry-gold'; // Default
  if (percentage < 30) {
    barColor = 'bg-red-500';
  } else if (percentage < 60) {
    barColor = 'bg-amber-400';
  }

  return (
    <div className="w-full h-1.5 bg-mulberry-900 rounded-full overflow-hidden border-b border-mulberry-800/30">
      <div 
        className={`h-full ${barColor} transition-all duration-100 ease-linear shadow-glow`}
        style={{ width: `${Math.max(0, percentage)}%` }}
      />
    </div>
  );
};
