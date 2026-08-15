/**
 * useHealthCheck — Phase 2
 * Polls the /health endpoint and exposes connection state.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { HealthService } from '@/services';
import type { ServerStatus, LogEntry } from '@/types';

interface UseHealthCheckOptions {
  interval?: number;
  onLog?: (entry: LogEntry) => void;
}

export function useHealthCheck(options: UseHealthCheckOptions = {}) {
  const { interval = 10000, onLog } = options;
  const [status, setStatus] = useState<ServerStatus>('disconnected');
  const [latency, setLatency] = useState<number | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  const check = useCallback(async () => {
    setStatus('checking');
    try {
      const result = await HealthService.check();
      setStatus('connected');
      setLatency(result.latency);
      setLastChecked(new Date());
      onLog?.({
        id: crypto.randomUUID(),
        time: new Date().toLocaleTimeString('en-US', { hour12: false }),
        message: `Health OK (${result.latency}ms)`,
        type: 'success',
      });
    } catch (error) {
      setStatus('disconnected');
      setLatency(null);
      onLog?.({
        id: crypto.randomUUID(),
        time: new Date().toLocaleTimeString('en-US', { hour12: false }),
        message: `Health check failed: ${error instanceof Error ? error.message : 'Unknown'}`,
        type: 'error',
      });
    }
  }, [onLog]);

  useEffect(() => {
    check();
    intervalRef.current = setInterval(check, interval);
    return () => clearInterval(intervalRef.current);
  }, [check, interval]);

  return { status, latency, lastChecked, check };
}

