import React, { useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import { ChatMessage } from '@/components/chat/ChatMessage';
import { TypingIndicator } from '@/components/chat/TypingIndicator';
import type { Message } from '@/types';

interface ChatAreaProps {
  messages: Message[];
  isTyping: boolean;
  input: string;
  setInput: (value: string) => void;
  onSend: () => void;
}

export const ChatArea: React.FC<ChatAreaProps> = ({
  messages,
  isTyping,
  input,
  setInput,
  onSend,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-hex-black">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 lg:px-8">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-hex-red/5 border border-hex-red/20 flex items-center justify-center mb-4 glow-red">
              <span className="text-hex-red text-2xl font-bold">H</span>
            </div>
            <h2 className="text-xl font-bold text-hex-text mb-2">akira AI</h2>
            <p className="text-sm text-hex-muted max-w-md">
              Your bbg and pookie  AI assistant is ready. Start a conversation or select a tool from the sidebar.
            </p>
            <div className="mt-6 flex gap-2 flex-wrap justify-center">
              {['Analyze payload', 'Scan target', 'Generate report'].map((suggestion) => (
                <span key={suggestion} className="px-3 py-1.5 rounded-lg bg-hex-panel border border-hex-border text-xs text-hex-muted cursor-pointer hover:border-hex-red/30 transition-colors">
                  {suggestion}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}
            {isTyping && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>
      
      {/* Input */}
      <div className="border-t border-hex-border p-4 lg:px-8">
        <div className="max-w-3xl mx-auto relative">
          <div className="flex items-end gap-2 bg-hex-panel border border-hex-border rounded-xl px-4 py-3 focus-within:border-hex-red/50 focus-within:ring-1 focus-within:ring-hex-red/20 transition-all">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="ask Akira..."
              rows={1}
              className="flex-1 bg-transparent text-sm text-hex-text placeholder-hex-muted resize-none outline-none min-h-[20px] max-h-[120px]"
            />
            <button
              onClick={onSend}
              disabled={!input.trim()}
              className="p-2 rounded-lg bg-hex-red/10 text-hex-red hover:bg-hex-red/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <Send size={16} />
            </button>
          </div>
          <p className="text-[10px] text-hex-muted text-center mt-2">
            bbg can never produce inaccurate information. Verify critical outputs.
          </p>
        </div>
      </div>
    </div>
  );
};

