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

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean };

function errorMessage(error: AxiosError): string {
  const payload = error.response?.data as { error?: { message?: string } } | undefined;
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
    const canRefresh =
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !url.includes('/auth/refresh/') &&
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
        } catch {
          await clearTokens();
          useSessionStore.getState().clearLocalSession();
        }
      }
    }

    return Promise.reject(new Error(errorMessage(error)));
  }
);
