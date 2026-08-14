import React, { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { audioManager } from '../audioManager';

interface AudioControlsProps {
  className?: string;
}

export const AudioControls: React.FC<AudioControlsProps> = ({ className = '' }) => {
  const [isMuted, setIsMuted] = useState(audioManager.isMuted());

  const toggleMute = () => {
    const nextMuted = !isMuted;
    audioManager.setMuted(nextMuted);
    setIsMuted(nextMuted);
  };

  return (
    <button
      id="audio-toggle-btn"
      onClick={toggleMute}
      aria-label={isMuted ? 'Unmute Audio' : 'Mute Audio'}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-full border border-amber-500/40 bg-slate-900/80 backdrop-blur-md text-amber-300 hover:text-amber-100 hover:border-amber-400 hover:bg-slate-800 transition-all shadow-lg text-xs font-semibold ${className}`}
    >
      {isMuted ? (
        <>
          <VolumeX className="w-4 h-4 text-rose-400" />
          <span className="text-rose-300">Sound Off</span>
        </>
      ) : (
        <>
          <Volume2 className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span className="text-amber-200">Sound On</span>
        </>
      )}
    </button>
  );
};
