// ============================================
// Core domain types for HexStrike GUI
// ============================================

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

export interface LogEntry {
  id: string;
  time: string;
  message: string;
  type: 'info' | 'success' | 'warn' | 'error';
}

export interface RequestEntry {
  id: string;
  method: string;
  path: string;
  status: number;
  latency?: number;
  timestamp: number;
}

export type ServerStatus = 'connected' | 'disconnected' | 'checking';

export interface HealthResponse {
  status: string;
  [key: string]: unknown;
}

