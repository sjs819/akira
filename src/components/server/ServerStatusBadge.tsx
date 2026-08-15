import React from 'react';
import { Badge } from '@/components/ui/Badge';
import type { ServerStatus } from '@/types';

interface ServerStatusBadgeProps {
  status: ServerStatus;
  latency: number | null;
}

export const ServerStatusBadge: React.FC<ServerStatusBadgeProps> = ({ status, latency }) => {
  const variant = status === 'connected' ? 'success' : status === 'checking' ? 'warning' : 'error';
  
  return (
    <Badge variant={variant}>
      <span className={`w-2 h-2 rounded-full ${status === 'connected' ? 'bg-green-400 animate-pulse-ring' : status === 'checking' ? 'bg-yellow-400' : 'bg-red-400'}`} />
      <span className="capitalize">{status}</span>
      {latency !== null && status === 'connected' && (
        <span className="text-hex-muted">{latency}ms</span>
      )}
    </Badge>
  );
};

