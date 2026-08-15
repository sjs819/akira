import React from 'react';
import { Plus, MessageSquare, Wrench, Settings } from 'lucide-react';
import type { ChatSession } from '@/types';

interface LeftSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  currentChat: string | null;
  onNewChat: () => void;
  chatHistory: ChatSession[];
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  isOpen,
  onToggle,
  currentChat,
  onNewChat,
  chatHistory,
}) => {
  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={onToggle} />
      )}
      
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-hex-dark border-r border-hex-border flex flex-col transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        {/* Header */}
        <div className="p-4 border-b border-hex-border">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-hex-red/10 border border-hex-red/30 flex items-center justify-center">
              <span className="text-hex-red text-xs font-bold">H</span>
            </div>
            <div>
              <h1 className="text-sm font-bold text-hex-text tracking-wide">AKIRA</h1>
              <p className="text-[10px] text-hex-muted font-mono uppercase tracking-wider">AI Console</p>
            </div>
          </div>
        </div>
        
        {/* New Chat */}
        <div className="p-3">
          <button
            onClick={onNewChat}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium bg-hex-red/10 text-hex-red border border-hex-red/30 hover:bg-hex-red/20 transition-all"
          >
            <Plus size={16} />
            New Chat
          </button>
        </div>
        
        {/* History */}
        <div className="flex-1 overflow-y-auto px-3 py-2">
          <p className="text-[10px] font-mono text-hex-muted uppercase tracking-wider mb-2 px-3">History</p>
          {chatHistory.length === 0 ? (
            <p className="text-xs text-hex-muted px-3 italic">No conversations yet</p>
          ) : (
            chatHistory.map((chat) => (
              <button
                key={chat.id}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-left transition-colors mb-1 ${
                  currentChat === chat.id 
                    ? 'bg-hex-panel text-hex-text border border-hex-border' 
                    : 'text-hex-muted hover:text-hex-text hover:bg-hex-panel/50'
                }`}
              >
                <MessageSquare size={14} />
                <span className="truncate">{chat.title}</span>
              </button>
            ))
          )}
        </div>
        
        {/* Bottom */}
        <div className="p-3 border-t border-hex-border space-y-1">
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-hex-muted hover:text-hex-text hover:bg-hex-panel transition-colors">
            <Wrench size={16} />
            Tools
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-hex-muted hover:text-hex-text hover:bg-hex-panel transition-colors">
            <Settings size={16} />
            Settings
          </button>
        </div>
      </aside>
    </>
  );
};

