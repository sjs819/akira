/**
 * useLogs — Centralized log management for the right sidebar.
 */

import { useState, useCallback } from 'react';
import type { LogEntry, RequestEntry } from '@/types';

export function useLogs() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [requests, setRequests] = useState<RequestEntry[]>([]);

  const addLog = useCallback((message: string, type: LogEntry['type'] = 'info') => {
    const entry: LogEntry = {
      id: crypto.randomUUID(),
      time: new Date().toLocaleTimeString('en-US', { hour12: false }),
      message,
      type,
    };
    setLogs(prev => [...prev.slice(-99), entry]);
  }, []);

  const addRequest = useCallback((method: string, path: string, status: number, latency?: number) => {
    const entry: RequestEntry = {
      id: crypto.randomUUID(),
      method,
      path,
      status,
      latency,
      timestamp: Date.now(),
    };
    setRequests(prev => [...prev.slice(-49), entry]);
  }, []);

  const clearLogs = useCallback(() => setLogs([]), []);

  return { logs, requests, addLog, addRequest, clearLogs };
}

