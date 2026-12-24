import {
  AxiosError,
  AxiosHeaders,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';

import { apiClient } from '../client';

const mockGetAccessToken = jest.fn();
const mockGetRefreshToken = jest.fn();
const mockSaveTokens = jest.fn();
const mockClearTokens = jest.fn();
const mockClearLocalSession = jest.fn();

jest.mock('@/services/storage/tokenStorage', () => ({
  getAccessToken: () => mockGetAccessToken(),
  getRefreshToken: () => mockGetRefreshToken(),
  saveTokens: (tokens: unknown) => mockSaveTokens(tokens),
  clearTokens: () => mockClearTokens(),
}));

jest.mock('@/store/sessionStore', () => ({
  useSessionStore: { getState: () => ({ clearLocalSession: mockClearLocalSession }) },
}));

const TEMPORARY_BUSY_MESSAGE = 'PelliJodi is temporarily busy. Please try again in a moment.';
const WORKER_CPU_HTML =
  '<!DOCTYPE html><html><head><title>Worker exceeded resource limits | pelli-jodi-backend.benerjed.workers.dev | Cloudflare</title></head><body>Worker exceeded CPU time limit.</body></html>';

const adapter = jest.fn();
let originalAdapter: typeof apiClient.defaults.adapter;

function okResponse(config: InternalAxiosRequestConfig, data: unknown): AxiosResponse {
  return {
    data,
    status: 200,
    statusText: 'OK',
    headers: new AxiosHeaders({ 'content-type': 'application/json' }),
    config,
  };
}

function errorWithResponse(
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown,
  contentType: string
): AxiosError {
  const response: AxiosResponse = {
    data,
    status,
    statusText: status === 503 ? 'Service Unavailable' : 'Error',
    headers: new AxiosHeaders({ 'content-type': contentType }),
    config,
  };
  return new AxiosError(
    `Request failed with status code ${status}`,
    AxiosError.ERR_BAD_RESPONSE,
    config,
    null,
    response
  );
}

function workerCpuLimitError(config: InternalAxiosRequestConfig): AxiosError {
  return errorWithResponse(config, 503, WORKER_CPU_HTML, 'text/html');
}

function backendError(config: InternalAxiosRequestConfig, status: number, data: unknown): AxiosError {
  return errorWithResponse(config, status, data, 'application/json');
}

function rejectWith(factory: (config: InternalAxiosRequestConfig) => AxiosError): AxiosAdapter {
  return async (config) => {
    throw factory(config);
  };
}

function respondWith(data: unknown): AxiosAdapter {
  return async (config) => okResponse(config, data);
}

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  mockGetAccessToken.mockResolvedValue(null);
  mockGetRefreshToken.mockResolvedValue(null);
  originalAdapter = apiClient.defaults.adapter;
  apiClient.defaults.adapter = adapter as unknown as AxiosAdapter;
});

afterEach(() => {
  apiClient.defaults.adapter = originalAdapter;
  jest.useRealTimers();
});

describe('apiClient Worker CPU-limit retry', () => {
  it('retries Cloudflare Worker 503 responses with exponential backoff and succeeds', async () => {
    adapter
      .mockImplementationOnce(rejectWith(workerCpuLimitError))
      .mockImplementationOnce(rejectWith(workerCpuLimitError))
      .mockImplementationOnce(respondWith({ data: { ok: true } }));

    const responsePromise = apiClient.get('/profiles/me/');
    const caught = responsePromise.then(
      (response) => response,
      (error: unknown) => error
    );

    await jest.advanceTimersByTimeAsync(0);
    expect(adapter).toHaveBeenCalledTimes(1);

    await jest.advanceTimersByTimeAsync(499);
    expect(adapter).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(1);
    expect(adapter).toHaveBeenCalledTimes(2);

    await jest.advanceTimersByTimeAsync(999);
    expect(adapter).toHaveBeenCalledTimes(2);
    await jest.advanceTimersByTimeAsync(1);
    expect(adapter).toHaveBeenCalledTimes(3);

    await expect(caught).resolves.toMatchObject({ status: 200, data: { data: { ok: true } } });
  });

  it('gives up after two retries with a temporary-busy message', async () => {
    adapter.mockImplementation(rejectWith(workerCpuLimitError));

    const caught = apiClient.get('/profiles/me/').catch((error: unknown) => error);

    await jest.advanceTimersByTimeAsync(0);
    await jest.advanceTimersByTimeAsync(500);
    expect(adapter).toHaveBeenCalledTimes(2);
    await jest.advanceTimersByTimeAsync(1000);

    const error = await caught;
    expect(adapter).toHaveBeenCalledTimes(3);
    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toBe(TEMPORARY_BUSY_MESSAGE);
  });

  it('does not retry ordinary backend JSON 503 responses', async () => {
    adapter.mockImplementation(
      rejectWith((config) =>
        backendError(config, 503, {
          error: { code: 'payment_not_configured', message: 'Payments are not configured' },
        })
      )
    );

    const error = await apiClient.get('/payments/order/').catch((caught: unknown) => caught);

    expect(adapter).toHaveBeenCalledTimes(1);
    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toBe('Payments are not configured');
  });

  it('refreshes an expired token and retries the original request', async () => {
    let storedAccessToken: string | null = 'access-1';
    mockGetAccessToken.mockImplementation(async () => storedAccessToken);
    mockGetRefreshToken.mockResolvedValue('refresh-1');
    mockSaveTokens.mockImplementation(async (tokens: { accessToken: string }) => {
      storedAccessToken = tokens.accessToken;
    });

    adapter.mockImplementation(async (config: InternalAxiosRequestConfig) => {
      if (config.url === '/auth/refresh/') {
        return okResponse(config, { data: { access: 'access-2', refresh: 'refresh-2' } });
      }
      const authorization = String(config.headers?.Authorization ?? '');
      if (authorization === 'Bearer access-1') {
        throw backendError(config, 401, { error: { message: 'Token expired' } });
      }
      if (authorization === 'Bearer access-2') {
        return okResponse(config, { data: { ok: true } });
      }
      throw new Error(`Unexpected Authorization header: ${authorization}`);
    });

    const response = await apiClient.get('/profiles/me/');

    expect(response.data).toEqual({ data: { ok: true } });
    expect(mockSaveTokens).toHaveBeenCalledWith({ accessToken: 'access-2', refreshToken: 'refresh-2' });
    expect(adapter.mock.calls.map(([config]: [InternalAxiosRequestConfig]) => config.url)).toEqual([
      '/profiles/me/',
      '/auth/refresh/',
      '/profiles/me/',
    ]);
  });

  it('keeps the stored session when the token refresh hits a busy Worker', async () => {
    mockGetAccessToken.mockResolvedValue('access-1');
    mockGetRefreshToken.mockResolvedValue('refresh-1');
    adapter.mockImplementation(async (config: InternalAxiosRequestConfig) => {
      if (config.url === '/auth/refresh/') {
        throw workerCpuLimitError(config);
      }
      throw backendError(config, 401, { error: { message: 'Token expired' } });
    });

    const caught = apiClient.get('/profiles/me/').catch((error: unknown) => error);

    await jest.advanceTimersByTimeAsync(0);
    expect(adapter).toHaveBeenCalledTimes(2);
    await jest.advanceTimersByTimeAsync(500);
    expect(adapter).toHaveBeenCalledTimes(3);
    await jest.advanceTimersByTimeAsync(1000);

    const error = await caught;
    expect(adapter).toHaveBeenCalledTimes(4);
    expect((error as Error).message).toBe(TEMPORARY_BUSY_MESSAGE);
    expect(mockSaveTokens).not.toHaveBeenCalled();
    expect(mockClearTokens).not.toHaveBeenCalled();
    expect(mockClearLocalSession).not.toHaveBeenCalled();
  });

  it('shows a wrong-password message when login is rejected', async () => {
    adapter.mockImplementation(
      rejectWith((config) =>
        backendError(config, 401, {
          error: { code: 'not_authenticated', message: 'Invalid email/phone or password.' },
        })
      )
    );

    const error = await apiClient
      .post('/auth/login/', { identifier: 'user@example.com', password: 'wrong-password' })
      .catch((caught: unknown) => caught);

    expect(adapter).toHaveBeenCalledTimes(1);
    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toBe('Wrong password. Please try again.');
    expect(mockGetRefreshToken).not.toHaveBeenCalled();
  });

  it('clears the stored session when the refresh token is rejected', async () => {
    mockGetAccessToken.mockResolvedValue('access-1');
    mockGetRefreshToken.mockResolvedValue('refresh-1');
    adapter.mockImplementation(async (config: InternalAxiosRequestConfig) => {
      if (config.url === '/auth/refresh/') {
        throw backendError(config, 401, { error: { message: 'Refresh token is invalid' } });
      }
      throw backendError(config, 401, { error: { message: 'Token expired' } });
    });

    const error = await apiClient.get('/profiles/me/').catch((caught: unknown) => caught);

    expect(adapter).toHaveBeenCalledTimes(2);
    expect((error as Error).message).toBe('Token expired');
    expect(mockClearTokens).toHaveBeenCalledTimes(1);
    expect(mockClearLocalSession).toHaveBeenCalledTimes(1);
    expect(mockSaveTokens).not.toHaveBeenCalled();
  });
});
