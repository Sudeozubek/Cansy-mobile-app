import type { ApiErrorBody, AuthResponse } from '@cansy/shared-types';
import { getApiBaseUrl } from './config';

export class ApiClientError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: ApiErrorBody,
  ) {
    super(body.error.message);
    this.name = 'ApiClientError';
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  accessToken?: string | null;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (options.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`;
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json();

  if (!response.ok) {
    throw new ApiClientError(response.status, data as ApiErrorBody);
  }

  return data as T;
}

export const authApi = {
  register: (body: { email: string; password: string; displayName?: string }) =>
    apiRequest<AuthResponse>('/auth/register', { method: 'POST', body }),
  login: (body: { email: string; password: string }) =>
    apiRequest<AuthResponse>('/auth/login', { method: 'POST', body }),
  refresh: (body: { refreshToken: string }) =>
    apiRequest<AuthResponse>('/auth/refresh', { method: 'POST', body }),
  logout: (accessToken: string, refreshToken: string) =>
    apiRequest<void>('/auth/logout', {
      method: 'POST',
      body: { refreshToken },
      accessToken,
    }),
  me: (accessToken: string) => apiRequest<AuthResponse['user']>('/me', { accessToken }),
};
