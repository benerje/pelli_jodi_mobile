import { create as createHttpClient, isAxiosError, type AxiosError, type InternalAxiosRequestConfig } from 'axios';

import { API_URL } from '@/services/config';
import {
  clearPartnerTokens,
  getPartnerAccessToken,
  getPartnerRefreshToken,
  savePartnerTokens,
} from '@/services/storage/partnerTokenStorage';
import { usePartnerStore } from '@/store/partnerStore';

/** Error shape surfaced by the partner portal so screens can show actionable backend messages. */
export class ApiError extends Error {
  code?: string;
  status?: number;
  details?: Record<string, unknown>;

  constructor(message: string, options?: { code?: string; status?: number; details?: Record<string, unknown> }) {
    super(message);
    this.name = 'ApiError';
    this.code = options?.code;
    this.status = options?.status;
    this.details = options?.details;
  }
}

type ApiErrorBody = {
  error?: { code?: string; message?: string; details?: Record<string, unknown> };
  detail?: string | { loc?: (string | number)[]; msg?: string }[];
};

function messageFromDetail(detail: ApiErrorBody['detail']): string | undefined {
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0]?.msg;
    if (first) return first.replace(/^Value error,\s*/i, '');
  }
  return undefined;
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (isAxiosError(error)) {
    const response = error.response;
    const body = response?.data as ApiErrorBody | undefined;
    const detail = body?.error;
    const message =
      detail?.message ||
      messageFromDetail(body?.detail) ||
      (error.code === 'ERR_NETWORK'
        ? 'Cannot reach the PelliJodi server. Check your connection and try again.'
        : error.code === 'ECONNABORTED'
          ? 'The request timed out. Please try again.'
          : error.message || 'Something went wrong. Please try again.');
    return new ApiError(message, {
      code: detail?.code,
      status: response?.status,
      details: detail?.details,
    });
  }
  if (error instanceof Error) return new ApiError(error.message);
  return new ApiError('Something went wrong. Please try again.');
}

export const partnerClient = createHttpClient({
  baseURL: API_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

partnerClient.interceptors.request.use(async (config) => {
  const token = await getPartnerAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const NO_REFRESH_PATHS = [
  '/partner/auth/refresh/',
  '/partner/auth/login/',
  '/partner/auth/register/',
  '/partner/auth/forgot-password/',
  '/partner/auth/reset-password/',
];

export async function clearPartnerSession(): Promise<void> {
  await clearPartnerTokens();
  usePartnerStore.getState().clearPartner();
}

partnerClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryConfig | undefined;
    const url = original?.url ?? '';
    const status = error.response?.status;
    const isAuthEntry = NO_REFRESH_PATHS.some((path) => url.includes(path));

    if (status === 401 && !isAuthEntry) {
      const refreshToken = await getPartnerRefreshToken();
      if (original && !original._retry && refreshToken) {
        original._retry = true;
        try {
          const res = await partnerClient.post('/partner/auth/refresh/', { refresh: refreshToken });
          const tokens = res.data.data as { access: string; refresh: string };
          await savePartnerTokens({ access: tokens.access, refresh: tokens.refresh });
          original.headers.Authorization = `Bearer ${tokens.access}`;
          return partnerClient(original);
        } catch {
          await clearPartnerSession();
        }
      } else {
        await clearPartnerSession();
      }
    }

    return Promise.reject(toApiError(error));
  }
);
