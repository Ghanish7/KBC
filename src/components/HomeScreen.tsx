import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, HelpCircle, Sparkles, Music, ShieldAlert } from 'lucide-react';
import { Difficulty } from '../types';
import { audioManager } from '../audioManager';
import { AudioControls } from './AudioControls';
import { KbcLogo } from './KbcLogo';

interface HomeScreenProps {
  onStartGame: (playerName: string, difficulty: Difficulty) => void;
  onOpenFFF: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onStartGame, onOpenFFF }) => {
  const [playerName, setPlayerName] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('MEDIUM');
  const [showInstructions, setShowInstructions] = useState(false);
  const [isPlayingIntroAudio, setIsPlayingIntroAudio] = useState(false);

  const handleStart = async (useFFF: boolean) => {
    const finalName = playerName.trim() || 'Contestant';
    
    setIsPlayingIntroAudio(true);
    // Play Intro Music: kaunbanegacrorepati_Ringtone.mp3
    try {
      await audioManager.playIntro();
    } catch (e) {
      console.error("Intro audio error caught:", e);
    } finally {
      setIsPlayingIntroAudio(false);
      if (useFFF) {
        onOpenFFF();
      } else {
        onStartGame(finalName, difficulty);
      }
    }
  };

  const handleSkipIntroAndStart = (useFFF: boolean) => {
    audioManager.stop();
    setIsPlayingIntroAudio(false);
    const finalName = playerName.trim() || 'Contestant';
    if (useFFF) {
      onOpenFFF();
    } else {
      onStartGame(finalName, difficulty);
    }
  };

  return (
    <div id="home-screen" className="min-h-screen w-full bg-slate-950/20 text-white flex flex-col items-center justify-center p-4 relative overflow-hidden backdrop-blur-[1px]">
      {/* Top Bar with Audio Controls */}
      <div className="absolute top-4 right-4 z-20">
        <AudioControls />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-xl mx-auto text-center z-10 flex flex-col items-center"
      >
        {/* KBC Logo Badge */}
        <div className="relative mb-4">
          <KbcLogo />
          <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black uppercase tracking-widest border border-yellow-300 shadow-lg">
            Official Quiz
          </span>
        </div>

        {/* Main Title */}
        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 bg-clip-text text-transparent mb-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
          Kaun Banega Crorepati
        </h1>
        <p className="text-xs sm:text-sm text-slate-200 max-w-md mb-6 drop-shadow-md">
          Test your knowledge, use lifelines wisely, climb the prize ladder, and claim the hot seat!
        </p>

        {/* Form Card */}
        <div className="w-full bg-[#1b053d]/85 border-2 border-yellow-400/80 rounded-2xl p-6 shadow-[0_0_40px_rgba(234,179,8,0.3)] backdrop-blur-md mb-6">
          {/* Contestant Name */}
          <div className="mb-5 text-left">
            <label htmlFor="player-name-input" className="block text-xs font-bold text-yellow-300 uppercase tracking-wider mb-2">
              Contestant Name
            </label>
            <input
              id="player-name-input"
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter your name..."
              className="w-full px-4 py-3 bg-[#100129] border border-yellow-400/50 rounded-xl text-white placeholder-purple-400/60 focus:outline-none focus:border-yellow-300 focus:ring-1 focus:ring-yellow-300 transition-all font-medium text-sm"
            />
          </div>

          {/* Difficulty Selection */}
          <div className="mb-6 text-left">
            <label className="block text-xs font-bold text-yellow-300 uppercase tracking-wider mb-2">
              Select Game Mode
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['EASY', 'MEDIUM', 'HARD'] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                    difficulty === d
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 border-yellow-300 shadow-md scale-105'
                      : 'bg-[#100129] border-purple-900 text-purple-300 hover:text-white'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Start Buttons */}
          <div className="space-y-3">
            {/* Fastest Finger First Play */}
            <button
              id="start-fff-btn"
              onClick={() => handleStart(true)}
              disabled={isPlayingIntroAudio}
              className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500 text-slate-950 font-black text-sm uppercase tracking-wider shadow-[0_0_20px_rgba(234,179,8,0.5)] hover:brightness-110 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-80"
            >
              <Sparkles className="w-5 h-5 text-slate-950" />
              <span>Fastest Finger First + Game</span>
            </button>

            {/* Direct Hot Seat Play */}
            <button
              id="start-direct-btn"
              onClick={() => handleStart(false)}
              disabled={isPlayingIntroAudio}
              className="w-full py-3 px-6 rounded-xl bg-[#100129] border-2 border-yellow-400/80 text-yellow-300 hover:text-white hover:bg-purple-900 font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 text-yellow-400" />
              <span>Direct Hot Seat Entry</span>
            </button>
          </div>

          {/* Intro Audio Playing Indicator */}
          {isPlayingIntroAudio && (
            <div className="mt-4 p-3 bg-purple-950/80 border border-yellow-400/50 rounded-xl text-xs text-yellow-200 flex items-center justify-between animate-pulse">
              <div className="flex items-center gap-2">
                <Music className="w-4 h-4 text-yellow-400 animate-bounce" />
                <span>Playing KBC Theme Music...</span>
              </div>
              <button
                onClick={() => handleSkipIntroAndStart(false)}
                className="text-[10px] font-bold uppercase underline text-yellow-300 hover:text-white"
              >
                Skip & Start Immediately
              </button>
            </div>
          )}
        </div>

        {/* Footer Links */}
        <div className="flex items-center gap-4 text-xs">
          <button
            onClick={() => setShowInstructions(true)}
            className="flex items-center gap-1.5 text-yellow-300 hover:text-white transition-colors font-semibold drop-shadow"
          >
            <HelpCircle className="w-4 h-4" />
            <span>Rules & Instructions</span>
          </button>
        </div>
      </motion.div>

      {/* Rules Modal */}
      <AnimatePresence>
        {showInstructions && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-[#1b053d] border-2 border-yellow-400 rounded-2xl max-w-lg w-full p-6 text-white shadow-[0_0_40px_rgba(234,179,8,0.4)] relative max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-yellow-400/30 pb-3 mb-4">
                <div className="flex items-center gap-2 text-yellow-300 font-bold text-base">
                  <ShieldAlert className="w-5 h-5 text-yellow-300" />
                  <span>KBC Rules & Guidelines</span>
                </div>
                <button
                  onClick={() => setShowInstructions(false)}
                  className="text-yellow-200 hover:text-white text-xs px-2 py-1 rounded bg-purple-900 border border-yellow-400/40"
                >
                  Close ✕
                </button>
              </div>

              <div className="space-y-3 text-xs text-purple-100 leading-relaxed">
                <p>
                  <strong className="text-yellow-300">1. Prize Ladder:</strong> Answer 10 questions to reach 1000 Grams Gold Jackpot.
                </p>
                <p>
                  <strong className="text-yellow-300">2. Guaranteed Safe Levels:</strong> Level 3 (5 Grams), Level 6 (25 Grams), and Level 10 (JACKPOT) are safe minimums.
                </p>
                <p>
                  <strong className="text-yellow-300">3. 30-Second Countdown:</strong> Starts AFTER the question music finishes playing.
                </p>
                <p>
                  <strong className="text-yellow-300">4. Lifelines:</strong> You have 4 lifelines (50:50, Audience Poll, Phone a Friend, Ask Expert). Each can be used ONCE per game.
                </p>
                <p>
                  <strong className="text-yellow-300">5. Quitting:</strong> You can choose to Quit at any question to walk away with your current accumulated earnings.
                </p>
              </div>

              <button
                onClick={() => setShowInstructions(false)}
                className="w-full mt-6 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-bold rounded-xl shadow-md text-xs hover:brightness-110"
              >
                Understood
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

