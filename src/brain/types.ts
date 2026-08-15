export interface AkiraConfig {
  hexstrikeBaseUrl: string;
  toolsJsonPath?: string;
  confidenceThreshold?: number;  
  maxRetries: number;
  retryDelayMs: number;
}

export interface ExecutionResult {
  success: boolean;
  message?: string;
  rawResult?: unknown;
  correlationId?: string;

  tool?: any;
  endpoint?: string;
  params?: any;
  rawResponse?: any;

  executionTimeMs?: number;

  error?: any;
}
