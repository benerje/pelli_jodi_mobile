import { create as createHttpClient, type AxiosError } from 'axios';

import { API_URL } from '@/services/config';
import { getAccessToken } from '@/services/storage/tokenStorage';

/**
 * Central HTTP client. Endpoint functions in `services/api/endpoints.ts` will use this client once
 * the Django API is connected; UI components never call Axios directly.
 */
export const apiClient = createHttpClient({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    // Token refresh and forced sign-out will be wired here with the authentication phase.
    return Promise.reject(error);
  }
);
