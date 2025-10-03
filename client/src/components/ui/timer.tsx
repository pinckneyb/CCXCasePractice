import { useState, useEffect } from "react";
import { Clock } from "lucide-react";

interface TimerProps {
  isRunning: boolean;
  onTimeUpdate?: (timeInSeconds: number) => void;
  initialTime?: number;
}

export function Timer({ isRunning, onTimeUpdate, initialTime = 0 }: TimerProps) {
  const [seconds, setSeconds] = useState(initialTime);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isRunning) {
      interval = setInterval(() => {
        setSeconds(prev => {
          const newTime = prev + 1;
          onTimeUpdate?.(newTime);
          return newTime;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, onTimeUpdate]);

  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center gap-2 text-primary">
      <Clock className="h-4 w-4" />
      <span className="text-2xl font-mono font-bold" data-testid="timer-display">
        {formatTime(seconds)}
      </span>
    </div>
  );
}
