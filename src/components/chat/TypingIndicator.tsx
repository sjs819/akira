import React from 'react';

export const TypingIndicator: React.FC = () => (
  <div className="flex items-start gap-3 mb-4">
    <div className="w-7 h-7 rounded-lg bg-hex-red/10 border border-hex-red/30 flex items-center justify-center flex-shrink-0 mt-1">
      <span className="text-hex-red text-xs font-bold">H</span>
    </div>
    <div className="bg-hex-panel border border-hex-border rounded-xl px-4 py-3">
      <div className="flex gap-1">
        <div className="w-2 h-2 rounded-full bg-hex-red animate-typing-bounce" />
        <div className="w-2 h-2 rounded-full bg-hex-red animate-typing-bounce [animation-delay:-0.16s]" />
        <div className="w-2 h-2 rounded-full bg-hex-red animate-typing-bounce [animation-delay:-0.32s]" />
      </div>
    </div>
  </div>
);

