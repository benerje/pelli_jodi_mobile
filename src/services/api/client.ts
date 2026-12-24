import { create as createHttpClient, type AxiosError, type InternalAxiosRequestConfig } from 'axios';

import { API_URL } from '@/services/config';
import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from '@/services/storage/tokenStorage';
import { useSessionStore } from '@/store/sessionStore';

/** Central HTTP client. Screens never call Axios directly. */
export const apiClient = createHttpClient({
  baseURL: API_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean; _cpuRetryCount?: number };

/** Cloudflare returns this HTML page when a Worker invocation exceeds its CPU allowance. */
const CPU_LIMIT_PATTERN = /Worker exceeded (?:resource limits|CPU time limit)|Error 1102/i;
const CPU_RETRY_BASE_DELAY_MS = 500;
const CPU_RETRY_MAX_RETRIES = 2;
const TEMPORARY_BUSY_MESSAGE = 'PelliJodi is temporarily busy. Please try again in a moment.';

function isWorkerCpuLimitResponse(response: AxiosError['response']): boolean {
  if (response?.status !== 503) return false;
  const data: unknown = response.data;
  return typeof data === 'string' && CPU_LIMIT_PATTERN.test(data);
}

function cpuRetryDelayMs(attempt: number, response: NonNullable<AxiosError['response']>): number {
  const retryAfterHeader = response.headers?.['retry-after'];
  const retryAfterSeconds = Number(retryAfterHeader);
  if (Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0) {
    return Math.min(retryAfterSeconds * 1000, 5000);
  }
  return CPU_RETRY_BASE_DELAY_MS * 2 ** attempt;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function errorMessage(error: AxiosError): string {
  if (isWorkerCpuLimitResponse(error.response)) {
    return TEMPORARY_BUSY_MESSAGE;
  }
  const payload = error.response?.data as { error?: { code?: string; message?: string } } | undefined;
  if (
    error.response?.status === 401 &&
    (error.config?.url ?? '').includes('/auth/login/') &&
    payload?.error?.code === 'not_authenticated'
  ) {
    return 'Wrong password. Please try again.';
  }
  if (payload?.error?.message) return payload.error.message;
  if (error.code === 'ERR_NETWORK') {
    return 'Cannot reach the PelliJodi server. Check that the backend is running and try again.';
  }
  return error.message || 'Something went wrong. Please try again.';
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryConfig | undefined;
    const url = original?.url ?? '';

    if (original && isWorkerCpuLimitResponse(error.response)) {
      const retryCount = original._cpuRetryCount ?? 0;
      if (retryCount < CPU_RETRY_MAX_RETRIES) {
        original._cpuRetryCount = retryCount + 1;
        await sleep(cpuRetryDelayMs(retryCount, error.response!));
        return apiClient(original);
      }
    }

    const canRefresh =
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !url.includes('/auth/refresh/') &&
      !url.includes('/auth/login/') &&
      !url.includes('/auth/send-otp/') &&
      !url.includes('/auth/verify-otp/');

    if (canRefresh) {
      original._retry = true;
      const refreshToken = await getRefreshToken();
      if (refreshToken) {
        try {
          const response = await apiClient.post('/auth/refresh/', { refresh: refreshToken });
          const tokens = response.data.data as { access: string; refresh: string };
          await saveTokens({ accessToken: tokens.access, refreshToken: tokens.refresh });
          original.headers.Authorization = `Bearer ${tokens.access}`;
          return apiClient(original);
        } catch (refreshError) {
          // A busy Worker is transient: keep the stored session so the next request can refresh.
          if (refreshError instanceof Error && refreshError.message === TEMPORARY_BUSY_MESSAGE) {
            return Promise.reject(refreshError);
          }
          await clearTokens();
          useSessionStore.getState().clearLocalSession();
        }
      }
    }

    return Promise.reject(new Error(errorMessage(error)));
  }
);
