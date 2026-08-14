import React, { useState } from 'react';
import { LifelinesState, Question, AudiencePollResult, PhoneFriendResult, ExpertResult, Language } from '../types';
import { Users, Zap, X, Sparkles, Phone } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LifelinesProps {
  lifelines: LifelinesState;
  currentQuestion: Question;
  hiddenOptions: number[];
  language?: Language;
  onUse5050: () => void;
  onUseAudiencePoll: () => void;
  onUsePhoneAFriend: () => void;
  onUseAskExpert: () => void;
  disabled: boolean;
  timerNode?: React.ReactNode;
}

export const Lifelines: React.FC<LifelinesProps> = ({
  lifelines,
  currentQuestion,
  hiddenOptions,
  language = 'HI',
  onUse5050,
  onUseAudiencePoll,
  onUsePhoneAFriend,
  onUseAskExpert,
  disabled,
  timerNode,
}) => {
  const [activeModal, setActiveModal] = useState<'NONE' | 'POLL' | 'PHONE' | 'EXPERT'>('NONE');

  const isHi = language === 'HI';

  // Generate realistic Audience Poll data heavily favoring correct answer (82% - 94%)
  const getAudiencePollResults = (): AudiencePollResult[] => {
    const correct = currentQuestion.correctAnswer;
    const labels = ['A', 'B', 'C', 'D'];
    
    const correctPct = Math.floor(Math.random() * 13) + 82; // 82% to 94%
    let remaining = 100 - correctPct;

    const results: number[] = [0, 0, 0, 0];
    results[correct] = correctPct;

    const activeIndices = [0, 1, 2, 3].filter(i => i !== correct && !hiddenOptions.includes(i));
    
    activeIndices.forEach((idx, i) => {
      if (i === activeIndices.length - 1) {
        results[idx] = remaining;
      } else {
        const allocated = Math.floor(Math.random() * (remaining / 2));
        results[idx] = allocated;
        remaining -= allocated;
      }
    });

    const optionsList = isHi && currentQuestion.optionsHi ? currentQuestion.optionsHi : currentQuestion.options;

    return labels.map((label, idx) => ({
      optionIndex: idx,
      optionLabel: label,
      optionText: optionsList[idx] || currentQuestion.options[idx],
      percentage: results[idx] || 0,
    }));
  };

  // Generate Phone a Friend Result (100% accurate)
  const getPhoneFriendResult = (): PhoneFriendResult => {
    const friendNames = ["Dr. Ananya Sharma", "Prof. Vikram Malhotra", "Rahul Mehta (Quiz Champion)"];
    const friendRoles = ["Historian & Quizzer", "Senior Research Fellow", "National Trivia Winner"];
    const randomIndex = Math.floor(Math.random() * friendNames.length);

    const labels = ['A', 'B', 'C', 'D'];
    const suggestedIdx = currentQuestion.correctAnswer;
    const optionLabel = labels[suggestedIdx];
    const optionsList = isHi && currentQuestion.optionsHi ? currentQuestion.optionsHi : currentQuestion.options;

    return {
      friendName: friendNames[randomIndex],
      friendRole: friendRoles[randomIndex],
      confidence: 100,
      suggestionText: isHi
        ? `नमस्ते! मुझे 100% पूरा विश्वास है कि सही उत्तर विकल्प ${optionLabel} ("${optionsList[suggestedIdx]}") ही है!`
        : `Hello! I am 100% confident that Option ${optionLabel} ("${optionsList[suggestedIdx]}") is the correct answer!`,
      suggestedOptionIndex: suggestedIdx,
    };
  };

  // Generate Ask the Expert Result (100% accurate)
  const getExpertResult = (): ExpertResult => {
    const suggestedIdx = currentQuestion.correctAnswer;
    const labels = ['A', 'B', 'C', 'D'];
    const optionLabel = labels[suggestedIdx];
    const optionsList = isHi && currentQuestion.optionsHi ? currentQuestion.optionsHi : currentQuestion.options;

    return {
      expertName: "Dr. K. S. Ramanujam",
      expertTitle: "Senior Quiz Master & Scholar",
      advice: isHi
        ? `प्रामाणिक तथ्यों के अनुसार, सही उत्तर बिना किसी संदेह के विकल्प ${optionLabel}: "${optionsList[suggestedIdx]}" ही है।`
        : `Based on fundamental facts, the correct answer is without doubt Option ${optionLabel}: "${optionsList[suggestedIdx]}".`,
      recommendedOptionIndex: suggestedIdx,
      confidence: "100%",
    };
  };

  const handleAudiencePollClick = () => {
    if (!lifelines.audiencePoll || disabled) return;
    onUseAudiencePoll();
    setActiveModal('POLL');
  };

  const handlePhoneFriendClick = () => {
    if (!lifelines.phoneAFriend || disabled) return;
    onUsePhoneAFriend();
    setActiveModal('PHONE');
  };

  const handleAskExpertClick = () => {
    if (!lifelines.askExpert || disabled) return;
    onUseAskExpert();
    setActiveModal('EXPERT');
  };

  return (
    <div id="lifelines-bar" className="flex items-center justify-center gap-2 sm:gap-4 my-2 w-full">
      {/* Left Pair of Lifelines: Audience Poll & 50:50 */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* 1. Audience Poll */}
        <button
          id="lifeline-audience-poll"
          onClick={handleAudiencePollClick}
          disabled={!lifelines.audiencePoll || disabled}
          title="Audience Poll"
          className={`relative w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-amber-400 bg-indigo-950/80 flex items-center justify-center shadow-[0_0_12px_rgba(234,179,8,0.5)] transition-all ${
            lifelines.audiencePoll && !disabled ? 'hover:bg-amber-500 hover:text-black cursor-pointer' : 'opacity-75 cursor-not-allowed'
          }`}
        >
          <Users className="w-5 h-5 text-amber-300" />
          {!lifelines.audiencePoll && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="text-rose-600 font-extrabold text-2xl drop-shadow-[0_0_4px_black] transform rotate-12">❌</span>
            </div>
          )}
        </button>

        {/* 2. 50/50 */}
        <button
          id="lifeline-5050"
          onClick={onUse5050}
          disabled={!lifelines.fiftyFifty || disabled}
          title="50/50"
          className={`relative w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-amber-400 bg-indigo-950/80 flex items-center justify-center shadow-[0_0_12px_rgba(234,179,8,0.5)] transition-all ${
            lifelines.fiftyFifty && !disabled ? 'hover:bg-amber-500 hover:text-black cursor-pointer' : 'opacity-75 cursor-not-allowed'
          }`}
        >
          <span className="text-amber-300 font-black text-xs sm:text-sm">50/50</span>
          {!lifelines.fiftyFifty && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="text-rose-600 font-extrabold text-2xl drop-shadow-[0_0_4px_black] transform rotate-12">❌</span>
            </div>
          )}
        </button>
      </div>

      {/* Middle: Timer Clock */}
      {timerNode && (
        <div className="mx-1 sm:mx-3 flex items-center justify-center">
          {timerNode}
        </div>
      )}

      {/* Right Pair of Lifelines: Ask Expert & Phone a Friend */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* 3. Ask Expert */}
        <button
          id="lifeline-expert"
          onClick={handleAskExpertClick}
          disabled={!lifelines.askExpert || disabled}
          title="Ask Expert"
          className={`relative w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-amber-400 bg-indigo-950/80 flex items-center justify-center shadow-[0_0_12px_rgba(234,179,8,0.5)] transition-all ${
            lifelines.askExpert && !disabled ? 'hover:bg-amber-500 hover:text-black cursor-pointer' : 'opacity-75 cursor-not-allowed'
          }`}
        >
          <Zap className="w-5 h-5 text-amber-300 fill-amber-300" />
          {!lifelines.askExpert && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="text-rose-600 font-extrabold text-2xl drop-shadow-[0_0_4px_black] transform rotate-12">❌</span>
            </div>
          )}
        </button>

        {/* 4. Phone a Friend */}
        <button
          id="lifeline-phone"
          onClick={handlePhoneFriendClick}
          disabled={!lifelines.phoneAFriend || disabled}
          title="Phone a Friend"
          className={`relative w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-amber-400 bg-indigo-950/80 flex items-center justify-center shadow-[0_0_12px_rgba(234,179,8,0.5)] transition-all ${
            lifelines.phoneAFriend && !disabled ? 'hover:bg-amber-500 hover:text-black cursor-pointer' : 'opacity-75 cursor-not-allowed'
          }`}
        >
          <Phone className="w-5 h-5 text-amber-300" />
          {!lifelines.phoneAFriend && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="text-rose-600 font-extrabold text-2xl drop-shadow-[0_0_4px_black] transform rotate-12">❌</span>
            </div>
          )}
        </button>
      </div>

      {/* Modal overlays for lifelines */}
      <AnimatePresence>
        {activeModal !== 'NONE' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-gradient-to-b from-indigo-950 via-slate-900 to-indigo-950 border-2 border-amber-400 rounded-2xl max-w-md w-full p-6 text-white shadow-[0_0_35px_rgba(234,179,8,0.4)] relative"
            >
              <button
                onClick={() => setActiveModal('NONE')}
                className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-full bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>

              {/* AUDIENCE POLL MODAL */}
              {activeModal === 'POLL' && (
                <div>
                  <div className="flex items-center gap-2 text-amber-300 font-extrabold text-lg mb-4 border-b border-amber-500/30 pb-2">
                    <Users className="w-6 h-6 text-amber-400" />
                    <span>{isHi ? 'ऑडियंस पोल के नतीजे (Audience Poll)' : 'Audience Poll Results'}</span>
                  </div>
                  <div className="space-y-3">
                    {getAudiencePollResults().map((res) => (
                      <div key={res.optionLabel} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-amber-300 font-bold">
                            {res.optionLabel} : {res.optionText}
                          </span>
                          <span className="text-emerald-400 font-mono font-bold">{res.percentage}%</span>
                        </div>
                        <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${res.percentage}%` }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                            className="h-full bg-gradient-to-r from-amber-500 to-yellow-300"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* PHONE A FRIEND MODAL */}
              {activeModal === 'PHONE' && (() => {
                const friend = getPhoneFriendResult();
                return (
                  <div>
                    <div className="flex items-center gap-2 text-amber-300 font-extrabold text-lg mb-4 border-b border-amber-500/30 pb-2">
                      <Phone className="w-6 h-6 text-emerald-400" />
                      <span>{isHi ? 'फोन अ फ्रेंड' : 'Phone a Friend'}</span>
                    </div>
                    <div className="bg-slate-950 p-4 rounded-xl border border-amber-500/30 mb-4">
                      <div className="text-sm font-bold text-amber-300">{friend.friendName}</div>
                      <div className="text-xs text-slate-400 mb-3">{friend.friendRole}</div>
                      <div className="p-3 bg-indigo-950/80 border-l-4 border-emerald-400 text-xs text-slate-200 italic leading-relaxed">
                        "{friend.suggestionText}"
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* ASK THE EXPERT MODAL */}
              {activeModal === 'EXPERT' && (() => {
                const expert = getExpertResult();
                return (
                  <div>
                    <div className="flex items-center gap-2 text-amber-300 font-extrabold text-lg mb-4 border-b border-amber-500/30 pb-2">
                      <Zap className="w-6 h-6 text-amber-400 fill-amber-400" />
                      <span>{isHi ? 'आस्क द एक्सपर्ट' : 'Ask the Expert'}</span>
                    </div>
                    <div className="flex items-center gap-3 bg-slate-950 p-3 rounded-xl border border-amber-500/30 mb-4">
                      <div className="w-10 h-10 rounded-full bg-amber-400 flex items-center justify-center text-slate-950 font-black text-lg">
                        <Sparkles className="w-5 h-5 text-slate-950" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-amber-300">{expert.expertName}</h4>
                        <p className="text-xs text-slate-400">{expert.expertTitle}</p>
                      </div>
                    </div>
                    <div className="p-3 bg-slate-950 rounded-xl border border-amber-500/20 text-xs text-slate-200 leading-relaxed mb-4">
                      {expert.advice}
                    </div>
                  </div>
                );
              })()}

              <button
                onClick={() => setActiveModal('NONE')}
                className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-extrabold text-xs rounded-xl shadow-md hover:brightness-110"
              >
                {isHi ? 'आगे बढ़ें (Continue)' : 'Continue'}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

