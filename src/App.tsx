import { useState, useCallback } from 'react';
import { LeftSidebar } from '@/components/layout/LeftSidebar';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { ChatArea } from '@/components/layout/ChatArea';
import { MobileHeader } from '@/components/layout/MobileHeader';
import { useHealthCheck } from '@/hooks/useHealthCheck';
import { useChat } from '@/hooks/useChat';
import { useLogs } from '@/hooks/useLogs';

/**
 * HexStrike AI GUI — Main Application
 *
 * Architecture:
 * - Phase 1: Complete UI with markdown, syntax highlighting, animations
 * - Phase 2: Health check polling via useHealthCheck hook
 * - Phase 3: Modular API services in src/services/
 * - Phase 4: AIProvider abstraction ready for any backend
 */

export default function App() {
  // Sidebar states
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(false);
  const [labsEnabled, setLabsEnabled] = useState(false);  

  // Logs & requests
  const { logs, requests, addLog } = useLogs();

  // Stable callback for health logging
  const handleHealthLog = useCallback(
    (entry: any) => {
      addLog(entry.message, entry.type);
    },
    [addLog]
  );

  // Health check (Phase 2)
  const {
    status: serverStatus,
    latency: serverLatency,
  } = useHealthCheck({
    interval: 10000,
    onLog: handleHealthLog,
  });

  // Chat state
  const {
    messages,
    isTyping,
    sessions,
    sendMessage,
    newSession,
  } = useChat();

  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;
    sendMessage(input, labsEnabled);
    setInput('');
  };

  return (
    <div className="h-screen w-screen bg-hex-black text-hex-text flex overflow-hidden">
      <LeftSidebar
        isOpen={leftOpen}
        onToggle={() => setLeftOpen(!leftOpen)}
        currentChat={null}
        onNewChat={newSession}
        chatHistory={sessions}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <MobileHeader
          onOpenLeft={() => setLeftOpen(true)}
          onToggleRight={() => setRightOpen(!rightOpen)}
        />

        <div className="flex-1 flex min-h-0">
          <ChatArea
            messages={messages}
            isTyping={isTyping}
            input={input}
            setInput={setInput}
            onSend={handleSend}
          />

            <RightSidebar
            isOpen={rightOpen}
            labsEnabled={labsEnabled}
            onLabsChange={setLabsEnabled}
            onToggle={() => setRightOpen(!rightOpen)}
            serverStatus={serverStatus}
            serverLatency={serverLatency}
            logs={logs}
            requestHistory={requests}
          />
        </div>
      </div>
    </div>
  );
}
