import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'motion/react';
import { audioManager } from '../audioManager';

interface CountdownProps {
  duration: number | null;
  isRunning: boolean;
  onTimeout: () => void;
  resetTrigger?: number | string;
  startDelay?: number; // Initial reading delay in seconds
}

export const Countdown: React.FC<CountdownProps> = ({
  duration,
  isRunning,
  onTimeout,
  resetTrigger,
  startDelay = 5,
}) => {
  const [timerState, setTimerState] = useState<{ delay: number; time: number | null }>({
    delay: startDelay,
    time: duration,
  });

  // Keep latest onTimeout ref to prevent effect re-subscriptions
  const onTimeoutRef = useRef(onTimeout);
  useEffect(() => {
    onTimeoutRef.current = onTimeout;
  }, [onTimeout]);

  // Reset timer state whenever duration, startDelay, or resetTrigger changes
  useEffect(() => {
    setTimerState({
      delay: startDelay,
      time: duration,
    });
  }, [duration, startDelay, resetTrigger]);

  // Main 1-second tick loop
  useEffect(() => {
    if (!isRunning || duration === null) return;

    const timer = setInterval(() => {
      setTimerState((prev) => {
        if (prev.time === null) return prev;

        // Phase 1: 5-second reading delay countdown
        if (prev.delay > 0) {
          return {
            delay: prev.delay - 1,
            time: prev.time,
          };
        }

        // Phase 2: Main question timer countdown
        if (prev.time <= 1) {
          clearInterval(timer);
          setTimeout(() => {
            onTimeoutRef.current();
          }, 0);
          return { delay: 0, time: 0 };
        }

        const nextTime = prev.time - 1;
        audioManager.playTick(nextTime % 2 === 0);

        return {
          delay: 0,
          time: nextTime,
        };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, duration, resetTrigger]);

  const { delay: delayLeft, time: timeLeft } = timerState;

  if (duration === null || timeLeft === null) {
    return (
      <div id="countdown-circle" className="flex items-center justify-center" title="No Time Limit">
        <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full border-2 border-yellow-400/80 bg-[#0d092d]/90 flex items-center justify-center shadow-[0_0_12px_rgba(234,179,8,0.5)]">
          <span className="text-base sm:text-xl font-extrabold text-yellow-300">
            ∞
          </span>
        </div>
      </div>
    );
  }

  // Visual Styling
  let textColor = 'text-amber-300';
  let ringColor = 'border-amber-400 shadow-[0_0_12px_rgba(234,179,8,0.5)]';

  const isReadingPhase = isRunning && delayLeft > 0;

  if (isReadingPhase) {
    textColor = 'text-emerald-300';
    ringColor = 'border-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.7)] animate-pulse';
  } else if (timeLeft <= 10) {
    textColor = 'text-rose-400 animate-pulse';
    ringColor = 'border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.8)]';
  } else if (timeLeft <= 20) {
    textColor = 'text-yellow-300';
    ringColor = 'border-yellow-400 shadow-[0_0_12px_rgba(234,179,8,0.6)]';
  }

  return (
    <div id="countdown-circle" className="relative flex flex-col items-center justify-center">
      {/* Timer Circle */}
      <motion.div 
        key={isReadingPhase ? `reading-${delayLeft}` : `time-${timeLeft}`}
        className={`w-11 h-11 sm:w-13 sm:h-13 rounded-full border-2 bg-[#0d092d]/90 flex flex-col items-center justify-center relative ${ringColor}`}
      >
        <span className={`text-base sm:text-xl font-extrabold font-mono ${textColor}`}>
          {timeLeft}
        </span>
      </motion.div>

      {/* Reading Time Label Pill */}
      {isReadingPhase && (
        <span className="absolute -bottom-4 whitespace-nowrap px-1.5 py-0.2 text-[9px] font-black uppercase tracking-wider text-emerald-300 bg-emerald-950/90 border border-emerald-400/60 rounded-full shadow-md animate-pulse">
          Reading ({delayLeft}s)
        </span>
      )}
    </div>
  );
};



