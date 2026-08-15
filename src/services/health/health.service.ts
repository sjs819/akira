/**
 * Health Service — Phase 2
 * Checks connectivity to the HexStrike Flask backend.
 * 
 * To add a new endpoint later:
 * 1. Create src/services/<feature>/ directory
 * 2. Add <feature>.service.ts and <feature>.types.ts
 * 3. Export from src/services/index.ts
 */

import { apiFetch } from '../api/client';
import type { HealthCheckResult, HealthCheckResponse } from './health.types';

export const HealthService = {
  /**
   * Perform a health check against the backend.
   * @returns Connection status, latency, and server metadata
   */
  async check(): Promise<HealthCheckResult> {
    const result = await apiFetch<HealthCheckResponse>('/health', {
      method: 'GET',
    });

    return {
      status: 'connected',
      latency: result.latency,
      data: result.data,
    };
  },
};

