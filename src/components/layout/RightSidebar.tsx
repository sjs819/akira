import React, { useState } from 'react';
import { Server, Zap, Activity, FlaskConical, ChevronLeft, ChevronRight } from 'lucide-react';
import { ServerStatusBadge } from '@/components/server/ServerStatusBadge';
import type { LogEntry, RequestEntry, ServerStatus } from '@/types';

  interface RightSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  labsEnabled: boolean;
  onLabsChange: (enabled: boolean) => void;
  serverStatus: ServerStatus;
  serverLatency: number | null;
  logs: LogEntry[];
  requestHistory: RequestEntry[];
}

 export const RightSidebar: React.FC<RightSidebarProps> = ({
  isOpen,
  onToggle,
  labsEnabled,
  onLabsChange,
  serverStatus,
  serverLatency,
  logs,
  requestHistory,
}) => {  

  const [activeTab, setActiveTab] = useState<'status' | 'tools' | 'logs'>('status');
  const tabs = [
    { id: 'status' as const, label: 'Status', icon: Server },
    { id: 'tools' as const, label: 'Tools', icon: Zap },
    { id: 'logs' as const, label: 'Logs', icon: Activity },
  ];

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

    <aside className={`fixed lg:static inset-y-0 right-0 z-50 w-72 bg-hex-dark border-l border-hex-border flex flex-col transition-transform duration-300 ${
      isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
    }`}>
      {/* Desktop toggle */}
      <button 
        onClick={onToggle}
        className="hidden lg:flex absolute -left-8 top-4 w-8 h-8 bg-hex-dark border border-hex-border border-r-0 rounded-l-lg items-center justify-center text-hex-muted hover:text-hex-text"
      >
        {isOpen ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
      
      {/* Tabs */}
      <div className="flex border-b border-hex-border">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-medium transition-colors ${
              activeTab === tab.id 
                ? 'text-hex-red border-b-2 border-hex-red bg-hex-red/5' 
                : 'text-hex-muted hover:text-hex-text'
            }`}
          >
            <tab.icon size={14} />
            {tab.label}
          </button>
        ))}
      </div>
      
      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'status' && (
          <div className="space-y-4">
            <div>
              <p className="text-[10px] font-mono text-hex-muted uppercase tracking-wider mb-2">Server</p>
              <ServerStatusBadge status={serverStatus} latency={serverLatency} />
          <div className="mt-4">
  <p className="text-[10px] font-mono text-hex-muted uppercase tracking-wider mb-2">
    Labs
  </p>

  <div className="flex items-center justify-between bg-hex-panel border border-hex-border rounded-lg px-3 py-2">
    <div className="flex items-center gap-2">
      <FlaskConical size={14} className={labsEnabled ? "text-white" : "text-hex-muted"} />
      <span className="text-xs font-medium">
        {labsEnabled ? "Enabled" : "Disabled"}
      </span>
    </div>

    <button
      onClick={() => onLabsChange(!labsEnabled)}
      className={`relative w-12 h-6 rounded-full overflow-hidden transition-colors duration-200 ease-in-out ${
        labsEnabled ? "bg-white" : "bg-black border border-hex-border"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full transition-transform duration-200 ease-in-out ${
          labsEnabled
            ? "translate-x-6 bg-black"
            : "translate-x-0 bg-white"
        }`}
      />
    </button>
  </div>
</div>     
         </div>
            
            <div>
              <p className="text-[10px] font-mono text-hex-muted uppercase tracking-wider mb-2">Endpoint</p>
              <div className="bg-hex-panel border border-hex-border rounded-lg px-3 py-2">
                <code className="text-xs font-mono text-hex-red">http://127.0.0.1:8888</code>
              </div>
            </div>
            
            <div>
              <p className="text-[10px] font-mono text-hex-muted uppercase tracking-wider mb-2">Request History</p>
              {requestHistory.length === 0 ? (
                <p className="text-xs text-hex-muted italic">No requests yet</p>
              ) : (
                <div className="space-y-1">
                  {requestHistory.map((req) => (
                    <div key={req.id} className="flex items-center justify-between bg-hex-panel border border-hex-border rounded px-2.5 py-1.5">
                      <span className="text-[10px] font-mono text-hex-muted">{req.method}</span>
                      <span className="text-[10px] font-mono text-hex-text truncate max-w-[100px]">{req.path}</span>
                      <span className={`text-[10px] font-mono ${req.status < 300 ? 'text-green-400' : 'text-red-400'}`}>
                        {req.status || 'ERR'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        
        {activeTab === 'tools' && (
          <div>
            <p className="text-[10px] font-mono text-hex-muted uppercase tracking-wider mb-2">Active Tools</p>
            <p className="text-xs text-hex-muted italic">No tools active. Connect to backend to see available tools.</p>
          </div>
        )}
        
        {activeTab === 'logs' && (
          <div>
            <p className="text-[10px] font-mono text-hex-muted uppercase tracking-wider mb-2">System Logs</p>
            <div className="bg-hex-black border border-hex-border rounded-lg p-2 font-mono text-[10px] space-y-1 max-h-96 overflow-y-auto">
              {logs.length === 0 ? (
                <span className="text-hex-muted italic">No logs yet...</span>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className={`${
                    log.type === 'error' ? 'text-red-400' : 
                    log.type === 'success' ? 'text-green-400' : 
                    log.type === 'warn' ? 'text-yellow-400' : 'text-hex-muted'
                  }`}>
                    <span className="text-hex-border">[{log.time}]</span> {log.message}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
    </>
  );
};

