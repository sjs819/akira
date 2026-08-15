/**
 * Barrel export for all API services.
 * Import from here to keep imports clean and discoverable.
 */

export { apiFetch } from './api/client';
export type { ApiResponse, ApiError } from './api/client';
export { HealthService } from './health/health.service';
export type { HealthCheckResult, HealthCheckResponse } from './health/health.types';

