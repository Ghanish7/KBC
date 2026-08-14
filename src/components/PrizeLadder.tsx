import React from 'react';
import { PrizeTier } from '../types';
import { KBC_PRIZE_LADDER } from '../questions';
import { motion } from 'motion/react';

interface PrizeLadderProps {
  currentLevel: number;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const PrizeLadder: React.FC<PrizeLadderProps> = ({
  currentLevel,
  isOpenMobile = false,
  onCloseMobile,
}) => {
  return (
    <div
      id="prize-ladder-container"
      className={`
        flex flex-col items-end justify-start font-sans select-none z-20
        ${isOpenMobile ? 'fixed inset-y-16 right-4 bg-[#1b053d]/95 border-2 border-yellow-400 p-4 rounded-xl z-50 max-h-[85vh] overflow-y-auto shadow-2xl' : 'relative w-full'}
      `}
    >
      {onCloseMobile && (
        <button
          onClick={onCloseMobile}
          className="md:hidden text-amber-300 hover:text-white text-xs px-2 py-1 mb-2 rounded bg-purple-900 border border-yellow-400/50"
        >
          Close ✕
        </button>
      )}

      <div className="flex flex-col gap-1 sm:gap-1.5 w-full max-w-[220px]">
        {KBC_PRIZE_LADDER.map((tier: PrizeTier) => {
          const isCurrent = currentLevel === tier.level;

          if (isCurrent) {
            return (
              <motion.div
                key={tier.level}
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                className="relative w-full h-8 sm:h-9 flex items-center justify-center my-0.5"
              >
                {/* Outer Pointed Hexagon Gold Frame */}
                <div
                  className="absolute inset-0 bg-gradient-to-r from-yellow-200 via-amber-400 to-yellow-300 p-[2px] shadow-[0_0_20px_rgba(250,204,21,0.8)]"
                  style={{
                    clipPath: 'polygon(16px 0%, calc(100% - 16px) 0%, 100% 50%, calc(100% - 16px) 100%, 16px 100%, 0% 50%)',
                  }}
                >
                  {/* Inner Gradient Box */}
                  <div
                    className="w-full h-full bg-gradient-to-r from-[#2c0860] via-[#5b17b0] to-[#2c0860] flex items-center justify-center px-4 relative text-white"
                    style={{
                      clipPath: 'polygon(15px 0%, calc(100% - 15px) 0%, 100% 50%, calc(100% - 15px) 100%, 15px 100%, 0% 50%)',
                    }}
                  >
                    {/* Inner gold rim lines */}
                    <div className="absolute top-0.5 left-4 right-4 h-[1px] bg-yellow-300/60" />
                    <div className="absolute bottom-0.5 left-4 right-4 h-[1px] bg-yellow-300/60" />

                    <div className="flex items-center gap-2 font-black text-xs sm:text-sm tracking-wider uppercase text-white drop-shadow-[0_1px_3px_rgba(0,0,0,1)]">
                      {/* Sunburst icon / plus */}
                      <span className="text-yellow-300 font-extrabold text-sm sm:text-base">+</span>
                      <span>{tier.amount}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          }

          return (
            <div
              key={tier.level}
              className="flex items-center justify-end gap-2 px-3 py-0.5 text-xs sm:text-sm font-semibold tracking-wider text-white opacity-90 hover:opacity-100 transition-opacity"
            >
              <span className="text-amber-300 font-extrabold text-xs sm:text-sm">+</span>
              <span className="font-extrabold uppercase drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                {tier.amount}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

