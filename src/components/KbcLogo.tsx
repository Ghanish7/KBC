import React from 'react';
import logoImg from '../assets/images/kbc_logo_cutout_1785002651913.jpg';

export const KbcLogo: React.FC = () => {
  return (
    <div className="relative w-36 h-36 sm:w-48 sm:h-48 flex items-center justify-center select-none mx-auto my-1">
      {/* Outer Glow Halo */}
      <div className="absolute inset-0 rounded-full bg-yellow-400/30 blur-md animate-pulse pointer-events-none" />

      {/* Circular Emblem Frame */}
      <div className="relative w-full h-full rounded-full p-[2px] bg-gradient-to-tr from-yellow-300 via-amber-400 to-yellow-200 shadow-[0_0_30px_rgba(234,179,8,0.7)] flex items-center justify-center overflow-hidden">
        <img
          src={logoImg}
          alt="Kaun Banega Crorepati Logo"
          className="w-full h-full object-cover rounded-full"
        />
      </div>
    </div>
  );
};

