import React from 'react';
import { motion } from 'motion/react';
import { Trophy, RefreshCw, Award, CheckCircle, Flame } from 'lucide-react';
import { Player } from '../types';

interface WinnerScreenProps {
  player: Player;
  reason: 'JACKPOT' | 'QUIT' | 'WRONG_ANSWER' | 'TIMEOUT';
  correctAnswerText?: string;
  onPlayAgain: () => void;
}

export const WinnerScreen: React.FC<WinnerScreenProps> = ({
  player,
  reason,
  correctAnswerText,
  onPlayAgain,
}) => {
  const currentDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  let title = "Game Finished";
  let subtitle = `Congratulations ${player.name || 'Contestant'}! You walked away with`;

  if (reason === 'JACKPOT') {
    title = "🎉 JACKPOT CROREPATI WINNER! 🎉";
    subtitle = "INCREDIBLE FEAT! You conquered all 10 questions and won the ultimate prize!";
  } else if (reason === 'QUIT') {
    title = "Smart Decision!";
    subtitle = "You chose to quit and secured your current winnings!";
  } else if (reason === 'WRONG_ANSWER') {
    title = "Incorrect Answer";
    subtitle = "You fell back to your guaranteed safe minimum winnings:";
  } else if (reason === 'TIMEOUT') {
    title = "Time Up!";
    subtitle = "The 30-second timer expired. You secured your safe minimum payout:";
  }

  return (
    <div id="winner-screen" className="min-h-screen w-full bg-slate-950/20 text-white flex flex-col items-center justify-center p-4 relative overflow-hidden backdrop-blur-[1px]">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-yellow-500/15 blur-[120px] rounded-full pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-xl mx-auto z-10 text-center"
      >
        {/* Top Trophy Icon */}
        <div className="w-24 h-24 sm:w-28 sm:h-28 mx-auto mb-4 rounded-full bg-gradient-to-tr from-amber-500 via-yellow-300 to-amber-500 p-1 shadow-[0_0_50px_rgba(234,179,8,0.6)] flex items-center justify-center">
          <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center border-2 border-amber-300">
            {reason === 'JACKPOT' ? (
              <Flame className="w-12 h-12 text-amber-400 animate-bounce" />
            ) : (
              <Trophy className="w-12 h-12 text-amber-400" />
            )}
          </div>
        </div>

        <h1 className="text-xl sm:text-3xl font-black text-amber-300 mb-2 tracking-wide">
          {title}
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mb-6 max-w-md mx-auto">
          {subtitle}
        </p>

        {correctAnswerText && (reason === 'WRONG_ANSWER' || reason === 'TIMEOUT') && (
          <div className="mb-6 p-3 bg-rose-950/80 border border-rose-500/50 rounded-xl text-xs text-rose-200">
            Correct Answer was: <strong className="text-emerald-300">{correctAnswerText}</strong>
          </div>
        )}

        {/* KBC Bank Cheque Card */}
        <div className="w-full bg-gradient-to-r from-amber-100 via-amber-50 to-amber-100 text-slate-900 rounded-2xl p-6 sm:p-8 border-4 border-amber-500 shadow-[0_0_40px_rgba(234,179,8,0.4)] relative mb-8 overflow-hidden">
          {/* Watermark Logo */}
          <div className="absolute right-4 bottom-4 opacity-10 text-amber-900 font-black text-6xl pointer-events-none uppercase">
            KBC
          </div>

          <div className="flex items-center justify-between border-b-2 border-amber-800/30 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Award className="w-6 h-6 text-amber-800" />
              <span className="font-extrabold text-xs sm:text-sm uppercase tracking-widest text-amber-900">
                Kaun Banega Crorepati Pay Cheque
              </span>
            </div>
            <span className="text-[10px] sm:text-xs font-mono font-bold text-amber-800">
              Date: {currentDate}
            </span>
          </div>

          <div className="text-left space-y-3 font-serif">
            <div>
              <span className="text-[10px] uppercase font-sans font-bold text-slate-600 block">
                Pay To The Order Of:
              </span>
              <span className="text-lg sm:text-2xl font-black text-slate-900 underline decoration-amber-600 decoration-2">
                {player.name || 'Contestant'}
              </span>
            </div>

            <div className="pt-2 flex items-center justify-between flex-wrap gap-2">
              <div>
                <span className="text-[10px] uppercase font-sans font-bold text-slate-600 block">
                  Amount Won:
                </span>
                <span className="text-xl sm:text-3xl font-black font-sans text-amber-900">
                  {player.totalWinnings || '₹0'}
                </span>
              </div>

              <div className="border-2 border-slate-900 px-4 py-1.5 rounded-lg bg-white/80 font-mono font-black text-slate-900 text-base shadow-inner">
                {player.totalWinnings || '₹0'}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-3 border-t border-amber-800/20 flex items-center justify-between text-[10px] font-sans font-bold text-slate-600">
            <span>Authorized Signature: Amitabh Bachchan</span>
            <span className="flex items-center gap-1 text-emerald-700">
              <CheckCircle className="w-3.5 h-3.5" /> Verified Prize
            </span>
          </div>
        </div>

        {/* Play Again Button */}
        <button
          id="play-again-btn"
          onClick={onPlayAgain}
          className="w-full py-4 px-8 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 font-black text-sm uppercase tracking-wider shadow-[0_0_25px_rgba(234,179,8,0.5)] hover:brightness-110 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-5 h-5 text-slate-950" />
          <span>Play KBC Again</span>
        </button>
      </motion.div>
    </div>
  );
};
