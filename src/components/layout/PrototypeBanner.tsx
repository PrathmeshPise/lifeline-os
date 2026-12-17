import React from 'react';
import { AlertTriangle } from 'lucide-react';

export const PrototypeBanner: React.FC = () => {
  return (
    <div className="bg-emergency-600/95 text-white text-xs sm:text-sm px-4 py-2 border-b border-red-400/40">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-2 text-center font-medium">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>
          <strong>PROTOTYPE NOTICE:</strong> LifeLine OS is a simulated mini-project demonstration — NOT an active emergency dispatch service. In a real emergency, call your local emergency number (e.g., <strong>112</strong> / <strong>911</strong> / <strong>108</strong>) immediately.
        </span>
      </div>
    </div>
  );
};
