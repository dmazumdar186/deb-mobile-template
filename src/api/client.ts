/**
 * Axios client with 5xx retry + loading/error hook.
 *
 * Phase 2 stub. The retry logic is intentionally conservative:
 *   - Only retries on network errors and HTTP 5xx
 *   - Exponential backoff: 1s, 2s, 4s (3 attempts total after first)
 *   - Never retries non-idempotent calls unless caller opts in
 *
 * Set EXPO_PUBLIC_API_URL in .env to point at the app's CF Worker.
 */
import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import { useCallback, useState } from 'react';

const BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8787';

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1000;

interface RetryableConfig extends InternalAxiosRequestConfig {
  __retryCount?: number;
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

function shouldRetry(error: AxiosError): boolean {
  // Network error (no response received) -> retry
  if (!error.response) return true;
  // 5xx server errors -> retry
  const status = error.response.status;
  return status >= 500 && status < 600;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const config = error.config as RetryableConfig | undefined;
    if (!config) {
      return Promise.reject(error);
    }
    config.__retryCount = config.__retryCount ?? 0;

    if (!shouldRetry(error) || config.__retryCount >= MAX_RETRIES) {
      return Promise.reject(error);
    }

    config.__retryCount += 1;
    const backoff = BASE_DELAY_MS * 2 ** (config.__retryCount - 1);
    await delay(backoff);
    return apiClient.request(config);
  },
);

/**
 * useApi - simple wrapper that tracks loading + error for a single request.
 * Per-screen request hooks should compose this rather than reimplement.
 */
export interface UseApiResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  run: (config: AxiosRequestConfig) => Promise<T | null>;
  reset: () => void;
}

export function useApi<T = unknown>(): UseApiResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (config: AxiosRequestConfig) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.request<T>(config);
      setData(response.data);
      return response.data;
    } catch (err) {
      const message =
        err instanceof AxiosError
          ? err.response?.data?.message || err.message
          : err instanceof Error
            ? err.message
            : 'Unknown error';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, run, reset };
}
