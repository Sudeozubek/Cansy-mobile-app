import type { AuthResponse } from '@cansy/shared-types';
import { apiRequest } from './api-request';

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
