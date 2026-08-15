import type { ApiErrorBody, AuthResponse } from '@cansy/shared-types';
import {
  clearSession,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from './auth';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export function getApiUrl(): string {
  return API_URL.replace(/\/$/, '');
}

export class ApiRequestError extends Error {
  code: string;
  status: number;

  constructor(status: number, body: ApiErrorBody) {
    super(body.error.message);
    this.code = body.error.code;
    this.status = status;
  }
}

async function parseJson<T>(response: Response): Promise<T> {
  const text = await response.text();
  if (!text) {
    return {} as T;
  }
  return JSON.parse(text) as T;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {},
): Promise<T> {
  const { token, headers, body, ...rest } = options;
  const hasJsonBody = body !== undefined && body !== null && body !== '';

  const response = await fetch(`${getApiUrl()}${path}`, {
    ...rest,
    body,
    headers: {
      ...(hasJsonBody ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  if (!response.ok) {
    const body = await parseJson<ApiErrorBody>(response);
    throw new ApiRequestError(response.status, body);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return parseJson<T>(response);
}

let refreshInFlight: Promise<boolean> | null = null;

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    return false;
  }

  if (refreshInFlight) {
    return refreshInFlight;
  }

  refreshInFlight = (async () => {
    try {
      const result = await apiRequest<AuthResponse>('/auth/refresh', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      });
      setTokens(result.tokens.accessToken, result.tokens.refreshToken);
      return true;
    } catch {
      clearSession();
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

export async function adminApiRequest<T>(
  path: string,
  options: Omit<RequestInit, 'headers'> & { headers?: Record<string, string> } = {},
): Promise<T> {
  const accessToken = getAccessToken();

  if (!accessToken && !getRefreshToken()) {
    throw new ApiRequestError(401, {
      error: { code: 'UNAUTHORIZED', message: 'Oturum bulunamadı.' },
    });
  }

  const run = (token: string | null) =>
    apiRequest<T>(path, {
      ...options,
      token,
    });

  try {
    if (accessToken) {
      return await run(accessToken);
    }
    const refreshed = await refreshAccessToken();
    if (!refreshed) {
      throw new ApiRequestError(401, {
        error: { code: 'UNAUTHORIZED', message: 'Oturum bulunamadı.' },
      });
    }
    return await run(getAccessToken());
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 401) {
      const refreshed = await refreshAccessToken();
      if (refreshed) {
        return await run(getAccessToken());
      }
    }
    throw error;
  }
}

export async function loginAdmin(email: string, password: string): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function logoutAdmin(): Promise<void> {
  const refreshToken = getRefreshToken();
  const accessToken = getAccessToken();
  clearSession();

  if (!refreshToken) {
    return;
  }

  try {
    await apiRequest('/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
      token: accessToken,
    });
  } catch {
    // Session already cleared locally; ignore remote logout errors.
  }
}
