import React from 'react';
import { motion } from 'motion/react';

interface OptionButtonProps {
  index: number;
  label: string; // 'A', 'B', 'C', 'D'
  text: string;
  selected: boolean;
  isCorrect: boolean;
  isWrong: boolean;
  isLocked: boolean;
  isHidden: boolean;
  disabled: boolean;
  onClick: () => void;
}

export const OptionButton: React.FC<OptionButtonProps> = ({
  index,
  label,
  text,
  selected,
  isCorrect,
  isWrong,
  isLocked,
  isHidden,
  disabled,
  onClick,
}) => {
  if (isHidden) {
    return (
      <div className="w-full h-12 sm:h-14 opacity-20 bg-purple-950/40 border border-yellow-500/30 rounded-full flex items-center justify-center cursor-not-allowed">
        <span className="text-yellow-400/50 text-xs font-mono">— 50:50 —</span>
      </div>
    );
  }

  // Outer Gold Border Gradients & Colors
  let outerBorder = 'from-yellow-300 via-amber-400 to-yellow-300 shadow-[0_0_15px_rgba(234,179,8,0.4)]';
  let innerBg = 'from-[#1c0542] via-[#421288] to-[#1c0542] text-white hover:from-[#2a0861] hover:to-[#2a0861]';
  let labelColor = 'text-yellow-300 font-black';

  if (isCorrect) {
    outerBorder = 'from-emerald-300 via-green-400 to-emerald-300 shadow-[0_0_25px_rgba(34,197,94,0.9)] animate-pulse';
    innerBg = 'from-emerald-700 via-green-600 to-emerald-700 text-white font-black';
    labelColor = 'text-emerald-200 font-black';
  } else if (isWrong) {
    outerBorder = 'from-rose-400 via-red-500 to-rose-400 shadow-[0_0_25px_rgba(239,68,68,0.9)] animate-pulse';
    innerBg = 'from-rose-800 via-red-700 to-rose-800 text-white font-black';
    labelColor = 'text-rose-200 font-black';
  } else if (selected || isLocked) {
    outerBorder = 'from-yellow-200 via-amber-300 to-yellow-200 shadow-[0_0_25px_rgba(250,204,21,0.9)] animate-pulse';
    innerBg = 'from-amber-500 via-yellow-400 to-amber-500 text-slate-950 font-black';
    labelColor = 'text-slate-950 font-black';
  }

  return (
    <motion.div
      whileHover={!disabled ? { scale: 1.015 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
      className="relative w-full flex items-center justify-center my-1 sm:my-1.5"
    >
      {/* Outer Left Line Connector */}
      <div className="flex-1 h-[1.5px] bg-gradient-to-r from-transparent via-yellow-400/80 to-amber-300" />

      {/* Pointed Double-Gold Hexagon Button */}
      <button
        id={`option-btn-${index}`}
        disabled={disabled}
        onClick={onClick}
        className="relative w-full max-w-lg mx-0 sm:mx-1 min-h-[52px] sm:min-h-[62px] cursor-pointer disabled:cursor-default focus:outline-none"
      >
        {/* Outer Gold Border */}
        <div
          className={`absolute inset-0 bg-gradient-to-r ${outerBorder} p-[2px] transition-all duration-200`}
          style={{
            clipPath: 'polygon(24px 0%, calc(100% - 24px) 0%, 100% 50%, calc(100% - 24px) 100%, 24px 100%, 0% 50%)',
          }}
        >
          {/* Inner Gap */}
          <div
            className="w-full h-full bg-[#180338] p-[1.5px]"
            style={{
              clipPath: 'polygon(23px 0%, calc(100% - 23px) 0%, 100% 50%, calc(100% - 23px) 100%, 23px 100%, 0% 50%)',
            }}
          >
            {/* Inner Double Gold Line Rim */}
            <div
              className={`w-full h-full bg-gradient-to-r ${outerBorder} p-[1px]`}
              style={{
                clipPath: 'polygon(22px 0%, calc(100% - 22px) 0%, 100% 50%, calc(100% - 22px) 100%, 22px 100%, 0% 50%)',
              }}
            >
              {/* Option Inner Content Box */}
              <div
                className={`w-full h-full bg-gradient-to-r ${innerBg} flex items-center justify-center sm:justify-start px-6 sm:px-10 text-center sm:text-left transition-all duration-200 relative`}
                style={{
                  clipPath: 'polygon(21px 0%, calc(100% - 21px) 0%, 100% 50%, calc(100% - 21px) 100%, 21px 100%, 0% 50%)',
                }}
              >
                {/* Top Inner Light Reflection */}
                <div className="absolute top-0.5 left-6 right-6 h-[1px] bg-gradient-to-r from-transparent via-yellow-200/40 to-transparent" />

                {/* Option Text */}
                <span className="text-sm sm:text-base md:text-lg font-extrabold tracking-wide drop-shadow-md">
                  <span className={`${labelColor} mr-2`}>
                    {label} :
                  </span>
                  <span>{text}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </button>

      {/* Outer Right Line Connector */}
      <div className="flex-1 h-[1.5px] bg-gradient-to-l from-transparent via-yellow-400/80 to-amber-300" />
    </motion.div>
  );
};

