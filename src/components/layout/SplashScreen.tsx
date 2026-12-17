import React, { useEffect, useState } from 'react';
import { Ambulance } from 'lucide-react';

interface SplashScreenProps {
  onFinish?: () => void;
  durationMs?: number;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onFinish,
  durationMs = 3200,
}) => {
  const [fading, setFading] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setFading(true);
    }, durationMs - 450);

    const hideTimer = setTimeout(() => {
      setVisible(false);
      onFinish?.();
    }, durationMs);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, [durationMs, onFinish]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-navy-950 px-6 transition-opacity duration-500 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle ambient glow */}
      <div className="absolute w-72 h-72 rounded-full bg-emergency-600/15 blur-3xl pointer-events-none" />

      <div className="relative flex flex-col items-center text-center space-y-5">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-emergency-500 to-emergency-600 flex items-center justify-center shadow-2xl shadow-red-600/40 animate-pulse">
          <Ambulance className="w-10 h-10 text-white" />
        </div>

        <div className="space-y-2">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
            LifeLine <span className="text-emergency-500">OS</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 font-medium">
            Every Second Matters. Every Connection Saves Lives.
          </p>
        </div>

        <div className="w-48 h-1.5 rounded-full bg-navy-800 overflow-hidden mt-2">
          <div className="h-full bg-gradient-to-r from-emergency-500 via-red-400 to-sky-400 animate-[splashProgress_3s_ease-out_forwards]" />
        </div>

        <p className="text-[11px] uppercase tracking-[0.25em] text-slate-400">
          Intelligent Emergency Coordination
        </p>
      </div>
    </div>
  );
};
