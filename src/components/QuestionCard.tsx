import React from 'react';
import { motion } from 'motion/react';
import { Question, Language } from '../types';

interface QuestionCardProps {
  question: Question;
  questionIndex: number;
  totalQuestions: number;
  language?: Language;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  questionIndex,
  language = 'HI',
}) => {
  const isHi = language === 'HI';
  const questionText = isHi && question.questionHi ? question.questionHi : question.question;

  // Dots color gradient arrays
  const leftDotColors = [
    '#00ff22', '#00e555', '#00d084', '#02b8a2', '#029cb8', 
    '#91d002', '#d0cc02', '#f5b800', '#f58700', '#f54200'
  ];
  const rightDotColors = [...leftDotColors].reverse();

  return (
    <motion.div
      id="question-card"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="relative w-full flex flex-col items-center justify-center my-2"
    >
      {/* Top Row: Colored Dots + Center Question Number Arch */}
      <div className="flex items-center justify-center gap-1 sm:gap-1.5 mb-1 z-10 w-full max-w-4xl px-2 overflow-hidden">
        {/* Left Glowing Dots */}
        <div className="flex items-center gap-1 sm:gap-1.5 flex-1 justify-end">
          {leftDotColors.map((color, idx) => (
            <div
              key={`left-dot-${idx}`}
              className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full shadow-[0_0_8px_currentColor] transition-all"
              style={{ backgroundColor: color, color: color }}
            />
          ))}
        </div>

        {/* Center Arched Number Dome */}
        <div className="relative flex items-center justify-center px-4 -mb-2">
          {/* Radial Sunburst glow lines behind */}
          <div className="absolute inset-0 flex items-center justify-center opacity-30">
            <div className="w-16 h-16 rounded-full bg-yellow-300 blur-md" />
          </div>

          {/* Semi-circular Arch Frame */}
          <div className="relative w-14 h-10 sm:w-16 sm:h-12 bg-gradient-to-b from-[#401278] to-[#1c043b] border-2 border-yellow-300 rounded-t-full flex items-center justify-center shadow-[0_0_15px_rgba(234,179,8,0.6)]">
            <span className="text-yellow-300 font-black text-lg sm:text-2xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
              {questionIndex + 1}
            </span>
          </div>
        </div>

        {/* Right Glowing Dots */}
        <div className="flex items-center gap-1 sm:gap-1.5 flex-1 justify-start">
          {rightDotColors.map((color, idx) => (
            <div
              key={`right-dot-${idx}`}
              className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full shadow-[0_0_8px_currentColor] transition-all"
              style={{ backgroundColor: color, color: color }}
            />
          ))}
        </div>
      </div>

      {/* Question Box Row with side gold line connectors */}
      <div className="relative w-full flex items-center justify-center">
        {/* Left screen connector line */}
        <div className="flex-1 h-[2px] bg-gradient-to-r from-transparent via-yellow-400 to-amber-300 shadow-[0_0_10px_rgba(234,179,8,0.8)]" />

        {/* Pointed Double-Gold Hexagonal Capsule Frame */}
        <div className="relative w-full max-w-4xl mx-0 sm:mx-1 min-h-[76px] sm:min-h-[92px] flex items-center justify-center">
          {/* Outer Gold Border */}
          <div
            className="absolute inset-0 bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-300 p-[2px] shadow-[0_0_25px_rgba(234,179,8,0.6)]"
            style={{
              clipPath: 'polygon(30px 0%, calc(100% - 30px) 0%, 100% 50%, calc(100% - 30px) 100%, 30px 100%, 0% 50%)',
            }}
          >
            {/* Inner Gold Border Gap */}
            <div
              className="w-full h-full bg-[#1b053d] p-[2px]"
              style={{
                clipPath: 'polygon(29px 0%, calc(100% - 29px) 0%, 100% 50%, calc(100% - 29px) 100%, 29px 100%, 0% 50%)',
              }}
            >
              {/* Inner Double Gold Line Rim */}
              <div
                className="w-full h-full bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-400 p-[1.5px]"
                style={{
                  clipPath: 'polygon(28px 0%, calc(100% - 28px) 0%, 100% 50%, calc(100% - 28px) 100%, 28px 100%, 0% 50%)',
                }}
              >
                {/* Question Inner Royal Purple Box */}
                <div
                  className="w-full h-full bg-gradient-to-r from-[#200647] via-[#4a1294] to-[#200647] flex items-center justify-center px-8 sm:px-14 py-4 relative"
                  style={{
                    clipPath: 'polygon(27px 0%, calc(100% - 27px) 0%, 100% 50%, calc(100% - 27px) 100%, 27px 100%, 0% 50%)',
                  }}
                >
                  {/* Top & Bottom inner horizontal shine highlight */}
                  <div className="absolute top-1 left-10 right-10 h-[1px] bg-gradient-to-r from-transparent via-yellow-200/50 to-transparent" />
                  <div className="absolute bottom-1 left-10 right-10 h-[1px] bg-gradient-to-r from-transparent via-yellow-200/50 to-transparent" />

                  <h2 className="text-white font-extrabold text-base sm:text-xl md:text-2xl text-center leading-relaxed tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                    {questionText}
                  </h2>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right screen connector line */}
        <div className="flex-1 h-[2px] bg-gradient-to-l from-transparent via-yellow-400 to-amber-300 shadow-[0_0_10px_rgba(234,179,8,0.8)]" />
      </div>
    </motion.div>
  );
};

