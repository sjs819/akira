/**
 * Types specific to the /health endpoint.
 */

export interface HealthCheckResponse {
  status: string;
  version?: string;
  uptime?: number;
  [key: string]: unknown;
}

export interface HealthCheckResult {
  status: 'connected' | 'disconnected';
  latency: number;
  data: HealthCheckResponse;
}

