import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { FFF_QUESTIONS } from '../questions';
import { ArrowUp, ArrowDown, CheckCircle2, XCircle, Zap, Play } from 'lucide-react';
import { audioManager } from '../audioManager';

interface FFFScreenProps {
  playerName: string;
  onWinFFF: () => void;
  onSkipFFF: () => void;
}

export const FFFScreen: React.FC<FFFScreenProps> = ({
  playerName,
  onWinFFF,
  onSkipFFF,
}) => {
  const [questionIndex, setQuestionIndex] = useState(() =>
    Math.floor(Math.random() * FFF_QUESTIONS.length)
  );
  const question = FFF_QUESTIONS[questionIndex] || FFF_QUESTIONS[0];

  const [orderedIndices, setOrderedIndices] = useState<number[]>([0, 1, 2, 3]);
  const [timeLeft, setTimeLeft] = useState(15);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  const handleNextFFFQuestion = () => {
    let nextIdx = Math.floor(Math.random() * FFF_QUESTIONS.length);
    if (nextIdx === questionIndex && FFF_QUESTIONS.length > 1) {
      nextIdx = (nextIdx + 1) % FFF_QUESTIONS.length;
    }
    setQuestionIndex(nextIdx);
    setOrderedIndices([0, 1, 2, 3]);
    setTimeLeft(15);
    setIsSubmitted(false);
    setIsCorrect(null);
    setElapsedSeconds(0);
  };

  useEffect(() => {
    if (isSubmitted) return;

    const startTime = Date.now();
    const timer = setInterval(() => {
      const remaining = 15 - Math.floor((Date.now() - startTime) / 1000);
      if (remaining <= 0) {
        setTimeLeft(0);
        handleSubmitOrder(true);
      } else {
        setTimeLeft(remaining);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isSubmitted]);

  const moveItem = (fromIndex: number, toIndex: number) => {
    if (isSubmitted) return;
    const updated = [...orderedIndices];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    setOrderedIndices(updated);
  };

  const handleSubmitOrder = (isAutoTimeout = false) => {
    if (isSubmitted) return;
    setIsSubmitted(true);

    const took = Math.max(1, 15 - timeLeft);
    setElapsedSeconds(took);

    const matches = orderedIndices.every((val, idx) => val === question.correctOrder[idx]);

    if (matches && !isAutoTimeout) {
      setIsCorrect(true);
      audioManager.playCorrect();
    } else {
      setIsCorrect(false);
      audioManager.playWrong();
    }
  };

  return (
    <div id="fff-screen" className="min-h-screen w-full bg-slate-950/20 text-white flex flex-col items-center justify-center p-4 backdrop-blur-[1px]">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-xl bg-[#1b053d]/90 border-2 border-yellow-400 rounded-2xl p-6 shadow-[0_0_40px_rgba(234,179,8,0.4)] text-center relative backdrop-blur-md"
      >
        <div className="flex items-center justify-between border-b border-amber-500/30 pb-3 mb-4">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm uppercase">
            <Zap className="w-5 h-5 text-amber-400 animate-pulse" />
            <span>Fastest Finger First</span>
          </div>
          <span className="px-3 py-1 bg-amber-500 text-slate-950 text-xs font-black rounded-full">
            ⏱ {timeLeft}s Left
          </span>
        </div>

        <p className="text-xs text-slate-400 uppercase tracking-wider mb-2 font-semibold">
          Contestant: <span className="text-amber-300 font-bold">{playerName || 'Contestant'}</span>
        </p>

        <h3 className="text-sm sm:text-base font-bold text-amber-200 mb-6 leading-relaxed">
          {question.question}
        </h3>

        {/* Reorderable Items List */}
        <div className="space-y-2 mb-6">
          {orderedIndices.map((itemIdx, pos) => (
            <motion.div
              key={itemIdx}
              layout
              className="flex items-center justify-between p-3 bg-slate-950 border border-amber-500/40 rounded-xl text-xs sm:text-sm font-semibold text-slate-100"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-amber-500 text-slate-950 font-black flex items-center justify-center text-xs">
                  {pos + 1}
                </span>
                <span>{question.items[itemIdx]}</span>
              </div>

              {!isSubmitted && (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => moveItem(pos, pos - 1)}
                    disabled={pos === 0}
                    className="p-1.5 rounded bg-slate-800 text-amber-400 hover:bg-amber-500 hover:text-slate-950 disabled:opacity-30 disabled:hover:bg-slate-800 disabled:hover:text-amber-400"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => moveItem(pos, pos + 1)}
                    disabled={pos === orderedIndices.length - 1}
                    className="p-1.5 rounded bg-slate-800 text-amber-400 hover:bg-amber-500 hover:text-slate-950 disabled:opacity-30 disabled:hover:bg-slate-800 disabled:hover:text-amber-400"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Submit or Result Feedback */}
        {!isSubmitted ? (
          <button
            onClick={() => handleSubmitOrder(false)}
            className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black rounded-xl shadow-lg hover:brightness-110 text-xs sm:text-sm uppercase tracking-wider"
          >
            Submit Final Sequence
          </button>
        ) : (
          <div className="space-y-4">
            {isCorrect ? (
              <div className="p-4 bg-emerald-950/80 border border-emerald-500/50 rounded-xl text-emerald-300 text-xs">
                <div className="flex items-center justify-center gap-2 text-sm font-bold mb-1">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>PERFECT! FASTEST FINGER FIRST WON IN {elapsedSeconds} SECONDS!</span>
                </div>
                <p>{question.explanation}</p>
              </div>
            ) : (
              <div className="p-4 bg-rose-950/80 border border-rose-500/50 rounded-xl text-rose-300 text-xs">
                <div className="flex items-center justify-center gap-2 text-sm font-bold mb-1">
                  <XCircle className="w-5 h-5 text-rose-400" />
                  <span>Time/Sequence Error! Correct Order:</span>
                </div>
                <p className="mt-1 font-medium">{question.explanation}</p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2">
              <button
                onClick={handleNextFFFQuestion}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold rounded-xl border border-amber-500/40 text-xs uppercase tracking-wider transition-all"
              >
                🔄 Try Another FFF Question
              </button>
              <button
                onClick={onWinFFF}
                className="w-full py-2.5 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 font-black rounded-xl shadow-lg hover:brightness-110 text-xs uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 text-slate-950 fill-current" />
                <span>Proceed to Hot Seat</span>
              </button>
            </div>
          </div>
        )}

        <button
          onClick={onSkipFFF}
          className="mt-4 text-xs text-slate-400 hover:text-amber-300 underline"
        >
          Skip FFF & Go Directly to Game
        </button>
      </motion.div>
    </div>
  );
};
