/**
 * Generic API client for HexStrike backend.
 * All service modules use this wrapper for consistent error handling,
 * timeouts, and request logging.
 */

const API_BASE = 'http://127.0.0.1:8888';

export interface ApiResponse<T> {
  data: T;
  status: number;
  latency: number;
}

export interface ApiError {
  message: string;
  status?: number;
  path: string;
}

/**
 * Generic fetch wrapper with timeout and standard headers.
 * @param path - API path (e.g., '/health')
 * @param options - Standard fetch options
 * @returns Promise with typed response data
 */
export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_BASE}${path}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  const startTime = performance.now();

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...options.headers,
      },
    });

    clearTimeout(timeoutId);
    const latency = Math.round(performance.now() - startTime);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = (await response.json().catch(() => ({}))) as T;

    return {
      data,
      status: response.status,
      latency,
    };
  } catch (error) {
    clearTimeout(timeoutId);
    const message = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`API Error [${path}]: ${message}`);
  }
}

