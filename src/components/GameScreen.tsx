import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Question, LifelinesState, Player, PrizeTier, Language } from '../types';
import { KBC_PRIZE_LADDER, getRandom10JainQuestions, ALL_JAIN_QUESTIONS_POOL } from '../questions';
import { QuestionCard } from './QuestionCard';
import { OptionButton } from './OptionButton';
import { Lifelines } from './Lifelines';
import { Countdown } from './Countdown';
import { PrizeLadder } from './PrizeLadder';
import { AudioControls } from './AudioControls';
import { KbcLogo } from './KbcLogo';
import { audioManager } from '../audioManager';
import { Menu, HelpCircle, Languages } from 'lucide-react';

interface GameScreenProps {
  player: Player;
  onFinishGame: (finalPlayer: Player, reason: 'JACKPOT' | 'QUIT' | 'WRONG_ANSWER' | 'TIMEOUT', correctAnswerText?: string) => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({ player, onFinishGame }) => {
  const [gameQuestions, setGameQuestions] = useState<Question[]>(() => getRandom10JainQuestions());
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isPreparingQuestion, setIsPreparingQuestion] = useState(true);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isLocked, setIsLocked] = useState(false);
  const [answerState, setAnswerState] = useState<'IDLE' | 'CORRECT' | 'WRONG'>('IDLE');
  const [language, setLanguage] = useState<Language>(player.language || 'HI');

  // Lifelines
  const [lifelines, setLifelines] = useState<LifelinesState>({
    fiftyFifty: true,
    audiencePoll: true,
    phoneAFriend: true,
    askExpert: true,
  });
  const [hiddenOptions, setHiddenOptions] = useState<number[]>([]);

  // Mobile Ladder Drawer State
  const [isLadderOpenMobile, setIsLadderOpenMobile] = useState(false);
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);

  // Timer refs to prevent double-advancing or orphaned timeouts
  const lockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoNextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lossTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAllTimers = useCallback(() => {
    if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
    if (autoNextTimerRef.current) clearTimeout(autoNextTimerRef.current);
    if (lossTimerRef.current) clearTimeout(lossTimerRef.current);
    lockTimerRef.current = null;
    autoNextTimerRef.current = null;
    lossTimerRef.current = null;
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const currentQuestion: Question = gameQuestions[currentQuestionIndex] || gameQuestions[0];
  const isHi = language === 'HI';

  // Prepare Question Suspense Audio Flow
  const startQuestionFlow = useCallback(async (index: number) => {
    setIsPreparingQuestion(true);
    setSelectedOption(null);
    setIsLocked(false);
    setAnswerState('IDLE');
    setHiddenOptions([]);

    try {
      await audioManager.playQuestion();
    } catch (e) {
      console.error("Question audio error:", e);
    } finally {
      setIsPreparingQuestion(false);
    }
  }, []);

  useEffect(() => {
    startQuestionFlow(currentQuestionIndex);
  }, [currentQuestionIndex, startQuestionFlow]);

  // Handle Option Select
  const handleSelectOption = (index: number) => {
    if (isPreparingQuestion || isLocked || answerState !== 'IDLE') return;
    setSelectedOption(index);
  };

  // Move to Next Question
  const handleNextQuestion = useCallback(() => {
    clearAllTimers();
    setSelectedOption(null);
    setIsLocked(false);
    setAnswerState('IDLE');
    setHiddenOptions([]);

    if (currentQuestionIndex + 1 >= gameQuestions.length) {
      audioManager.playWin();
      onFinishGame(
        {
          ...player,
          highestLevel: 10,
          totalWinnings: '₹7 Crore',
          totalWinningsAmount: 70000000,
        },
        'JACKPOT'
      );
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  }, [clearAllTimers, currentQuestionIndex, gameQuestions.length, onFinishGame, player]);

  // Handle Lock Answer
  const handleLockAnswer = async () => {
    if (selectedOption === null || isLocked) return;

    setIsLocked(true);
    audioManager.playLock();

    clearAllTimers();

    // Pause for suspense before revealing correct answer
    lockTimerRef.current = setTimeout(async () => {
      const isRight = selectedOption === currentQuestion.correctAnswer;

      if (isRight) {
        setAnswerState('CORRECT');
        await audioManager.playCorrect();
      } else {
        setAnswerState('WRONG');
        await audioManager.playWrong();

        const clearedLevel = currentQuestionIndex;
        let safeWinnings = '₹0';
        let safeAmount = 0;

        if (clearedLevel >= 6) {
          safeWinnings = '₹12.5 Lakh';
          safeAmount = 1250000;
        } else if (clearedLevel >= 3) {
          safeWinnings = '₹1.6 Lakh';
          safeAmount = 160000;
        }

        const optionsList = isHi && currentQuestion.optionsHi ? currentQuestion.optionsHi : currentQuestion.options;

        lossTimerRef.current = setTimeout(() => {
          audioManager.playLoss();
          onFinishGame(
            {
              ...player,
              highestLevel: clearedLevel,
              totalWinnings: safeWinnings,
              totalWinningsAmount: safeAmount,
            },
            'WRONG_ANSWER',
            optionsList[currentQuestion.correctAnswer]
          );
        }, 2000);
      }
    }, 1800);
  };

  // Handle Countdown Timeout
  const handleTimeout = async () => {
    if (isLocked || answerState !== 'IDLE' || isPreparingQuestion) return;

    audioManager.playWrong();
    setAnswerState('WRONG');

    const clearedLevel = currentQuestionIndex;
    let safeWinnings = '₹0';
    let safeAmount = 0;

    if (clearedLevel >= 6) {
      safeWinnings = '₹12.5 Lakh';
      safeAmount = 1250000;
    } else if (clearedLevel >= 3) {
      safeWinnings = '₹1.6 Lakh';
      safeAmount = 160000;
    }

    const optionsList = isHi && currentQuestion.optionsHi ? currentQuestion.optionsHi : currentQuestion.options;

    setTimeout(() => {
      audioManager.playLoss();
      onFinishGame(
        {
          ...player,
          highestLevel: clearedLevel,
          totalWinnings: safeWinnings,
          totalWinningsAmount: safeAmount,
        },
        'TIMEOUT',
        optionsList[currentQuestion.correctAnswer]
      );
    }, 1800);
  };

  // Handle Lifelines
  const handleUse5050 = () => {
    if (!lifelines.fiftyFifty || isLocked || isPreparingQuestion) return;

    const correct = currentQuestion.correctAnswer;
    const incorrectIndices = [0, 1, 2, 3].filter((idx) => idx !== correct);
    
    const shuffled = [...incorrectIndices].sort(() => 0.5 - Math.random());
    const toHide = shuffled.slice(0, 2);

    setHiddenOptions(toHide);
    setLifelines((prev) => ({ ...prev, fiftyFifty: false }));
  };

  // Handle Quit Game
  const handleConfirmQuit = () => {
    const prevIndex = currentQuestionIndex - 1;
    let quitWinnings = '₹0';
    let quitAmount = 0;

    if (prevIndex >= 0) {
      const prevTier = KBC_PRIZE_LADDER.find((t) => t.level === prevIndex + 1);
      if (prevTier) {
        quitWinnings = prevTier.amount;
        quitAmount = prevTier.numericAmount;
      }
    }

    audioManager.playWin();
    onFinishGame(
      {
        ...player,
        highestLevel: currentQuestionIndex,
        totalWinnings: quitWinnings,
        totalWinningsAmount: quitAmount,
      },
      'QUIT'
    );
  };

  const currentOptions = isHi && currentQuestion.optionsHi ? currentQuestion.optionsHi : currentQuestion.options;

  // Determine countdown timer duration based on question index:
  // Q1 to Q4 (index 0..3): 30 sec
  // Q5 to Q7 (index 4..6): 60 sec
  // Q8 to Q10 (index 7..9): No timer (null)
  const timerDuration = currentQuestionIndex < 4 ? 30 : currentQuestionIndex < 7 ? 60 : null;

  return (
    <div id="game-screen" className="min-h-screen w-full bg-[#12022b]/40 text-white flex flex-col p-2 sm:p-4 relative overflow-x-hidden justify-between backdrop-blur-[1px]">
      
      {/* Top Section: Header + Logo + Floating Prize Ladder */}
      <div className="w-full max-w-6xl mx-auto flex flex-col relative z-10">
        
        {/* Top Control Bar */}
        <header className="flex items-center justify-between gap-2 w-full py-1.5 px-1 border-b border-yellow-500/20 mb-1">
          {/* Top Left: Quit Button */}
          <button
            id="quit-game-btn"
            onClick={() => setShowQuitConfirm(true)}
            className="border-2 border-yellow-400 font-extrabold text-yellow-300 bg-purple-950/90 rounded px-3 sm:px-4 py-1 text-xs sm:text-sm hover:bg-yellow-400 hover:text-black transition-all shadow-[0_0_10px_rgba(234,179,8,0.3)] cursor-pointer"
          >
            Quit
          </button>

          {/* Top Right Controls */}
          <div className="flex items-center gap-2">
            {/* Header Next Question Button */}
            <button
              id="header-next-question-btn"
              onClick={handleNextQuestion}
              disabled={isPreparingQuestion}
              className="flex items-center gap-1 border border-emerald-400/60 bg-emerald-950/90 hover:bg-emerald-800 text-emerald-300 hover:text-white px-2.5 py-1 rounded text-[11px] font-black transition-all shadow-[0_0_12px_rgba(16,185,129,0.4)] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              title={isHi ? 'अगला प्रश्न' : 'Next Question'}
            >
              <span>{isHi ? 'अगला प्रश्न ➔' : 'Next Question ➔'}</span>
            </button>

            <button
              onClick={() => setLanguage(language === 'HI' ? 'EN' : 'HI')}
              className="flex items-center gap-1 border border-yellow-400/50 bg-purple-950 px-2 py-1 rounded text-[11px] font-bold text-yellow-300 hover:bg-yellow-400 hover:text-black transition-all"
              title="Toggle Language"
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{language === 'HI' ? 'हिन्दी' : 'EN'}</span>
            </button>

            <button
              onClick={() => setIsLadderOpenMobile(!isLadderOpenMobile)}
              className="md:hidden p-1.5 rounded bg-purple-950 border border-yellow-500/40 text-yellow-300 hover:bg-purple-900"
              title="Toggle Prize Ladder"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Center Logo Row with Floating Prize Ladder on Right */}
        <div className="relative w-full flex items-center justify-center my-1">
          {/* Center KBC Gyaan-Pati Emblem */}
          <KbcLogo />

          {/* Prize Ladder Positioned Right */}
          <div className="hidden md:block absolute right-0 top-0 w-48 z-20">
            <PrizeLadder currentLevel={currentQuestionIndex + 1} />
          </div>
        </div>
      </div>

      {/* Center Section: Question Card & 2x2 Options Grid */}
      <div className="w-full max-w-5xl mx-auto flex flex-col items-center justify-center my-auto z-10 px-1">
        {isPreparingQuestion ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full my-6 p-6 rounded-2xl bg-[#1e0442]/90 border-2 border-yellow-400 text-center shadow-[0_0_35px_rgba(234,179,8,0.4)] backdrop-blur-md"
          >
            <div className="w-10 h-10 mx-auto mb-3 rounded-full border-4 border-yellow-400 border-t-transparent animate-spin" />
            <h3 className="text-xl font-black text-yellow-300 uppercase tracking-widest mb-1">
              {isHi ? `प्रश्न ${currentQuestionIndex + 1}` : `Question ${currentQuestionIndex + 1}`}
            </h3>
            <p className="text-sm font-bold text-amber-200">
              {isHi ? `पुरस्कार: ${currentQuestion.prize}` : `Prize: ${currentQuestion.prize}`}
            </p>
          </motion.div>
        ) : (
          <>
            {/* Lifelines & Timer Control Bar - Timer in the middle of 4 Lifelines */}
            <div className="w-full max-w-4xl flex items-center justify-center gap-2 mb-2 px-2 z-20">
              <Lifelines
                lifelines={lifelines}
                currentQuestion={currentQuestion}
                hiddenOptions={hiddenOptions}
                language={language}
                onUse5050={handleUse5050}
                onUseAudiencePoll={() => setLifelines((prev) => ({ ...prev, audiencePoll: false }))}
                onUsePhoneAFriend={() => setLifelines((prev) => ({ ...prev, phoneAFriend: false }))}
                onUseAskExpert={() => setLifelines((prev) => ({ ...prev, askExpert: false }))}
                disabled={isPreparingQuestion || isLocked || answerState !== 'IDLE'}
                timerNode={
                  <Countdown
                    key={currentQuestionIndex}
                    duration={timerDuration}
                    startDelay={5}
                    isRunning={!isPreparingQuestion && !isLocked && answerState === 'IDLE'}
                    onTimeout={handleTimeout}
                    resetTrigger={currentQuestionIndex}
                  />
                }
              />
            </div>

            {/* Question Card with Number Arch & Glowing Dots */}
            <QuestionCard
              question={currentQuestion}
              questionIndex={currentQuestionIndex}
              totalQuestions={gameQuestions.length}
              language={language}
            />

            {/* 2x2 Options Grid */}
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 my-2">
              {currentOptions.map((optText, idx) => {
                const label = ['A', 'B', 'C', 'D'][idx];
                const isOptSelected = selectedOption === idx;
                const isOptCorrect = answerState !== 'IDLE' && idx === currentQuestion.correctAnswer;
                const isOptWrong = answerState === 'WRONG' && isOptSelected && idx !== currentQuestion.correctAnswer;
                const isOptHidden = hiddenOptions.includes(idx);

                return (
                  <OptionButton
                    key={idx}
                    index={idx}
                    label={label}
                    text={optText}
                    selected={isOptSelected}
                    isCorrect={isOptCorrect}
                    isWrong={isOptWrong}
                    isLocked={isLocked && isOptSelected}
                    isHidden={isOptHidden}
                    disabled={isLocked || answerState !== 'IDLE' || isOptHidden}
                    onClick={() => handleSelectOption(idx)}
                  />
                );
              })}
            </div>

            {/* Lock Confirmation Button */}
            {selectedOption !== null && !isLocked && answerState === 'IDLE' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full mt-2 flex items-center justify-center"
              >
                <button
                  id="lock-answer-btn"
                  onClick={handleLockAnswer}
                  className="w-full sm:w-auto px-10 py-2.5 rounded-full bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500 text-slate-950 font-black text-sm uppercase tracking-wider shadow-[0_0_25px_rgba(250,204,21,0.8)] hover:brightness-110 active:scale-98 transition-all cursor-pointer animate-pulse"
                >
                  🔒 {isHi ? `उत्तर लॉक करें: ${['A', 'B', 'C', 'D'][selectedOption]}` : `Lock Answer ${['A', 'B', 'C', 'D'][selectedOption]}?`}
                </button>
              </motion.div>
            )}

            {/* Next Question Prominent Action Button on Correct Answer */}
            {answerState === 'CORRECT' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="w-full mt-3 flex items-center justify-center"
              >
                <button
                  id="next-question-btn"
                  onClick={handleNextQuestion}
                  className="w-full sm:w-auto px-10 py-3 rounded-full bg-gradient-to-r from-emerald-500 via-green-300 to-emerald-500 text-slate-950 font-black text-base uppercase tracking-wider shadow-[0_0_30px_rgba(34,197,94,0.9)] hover:scale-105 active:scale-98 transition-all cursor-pointer animate-pulse flex items-center justify-center gap-2"
                >
                  <span>{isHi ? 'अगला प्रश्न ➔' : 'Next Question ➔'}</span>
                </button>
              </motion.div>
            )}
          </>
        )}
      </div>

      {/* Bottom Bar: Audio Controls */}
      <div className="w-full max-w-5xl mx-auto flex items-center justify-end pb-1 pr-1 z-10">
        <AudioControls />
      </div>

      {/* Mobile Drawer Prize Ladder */}
      {isLadderOpenMobile && (
        <PrizeLadder
          currentLevel={currentQuestionIndex + 1}
          isOpenMobile={true}
          onCloseMobile={() => setIsLadderOpenMobile(false)}
        />
      )}

      {/* Quit Confirmation Modal */}
      <AnimatePresence>
        {showQuitConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-indigo-950 border-2 border-amber-400 rounded-2xl max-w-sm w-full p-6 text-white shadow-[0_0_35px_rgba(234,179,8,0.4)] text-center relative"
            >
              <HelpCircle className="w-12 h-12 text-amber-400 mx-auto mb-3" />
              <h3 className="text-lg font-black text-amber-300 mb-2">
                {isHi ? 'क्या आप वास्तव में गेम छोड़ना चाहते हैं?' : 'Are you sure you want to Quit?'}
              </h3>
              <p className="text-xs text-slate-200 mb-6">
                {isHi ? 'आप अर्जित की गई कुल धनराशि के साथ खेल समाप्त करेंगे:' : 'You will walk away with your accumulated earnings:'}{' '}
                <strong className="text-yellow-300 font-bold block text-sm mt-1">
                  {currentQuestionIndex > 0
                    ? KBC_PRIZE_LADDER.find((t) => t.level === currentQuestionIndex)?.amount || '₹0'
                    : '₹0'}
                </strong>
              </p>

              <div className="flex gap-3">
                <button
                  onClick={handleConfirmQuit}
                  className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs shadow-md"
                >
                  {isHi ? 'हां, खेल छोड़ें' : 'Yes, Quit & Collect'}
                </button>
                <button
                  onClick={() => setShowQuitConfirm(false)}
                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs border border-slate-700"
                >
                  {isHi ? 'खेल जारी रखें' : 'Continue Playing'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
