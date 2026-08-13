import type { ApiErrorBody } from '@cansy/shared-types';
import { ApiClientError, apiRequest } from '@/lib/api-request';
import { useAuthStore } from '@/store/auth-store';

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
}

export async function withAuthRetry<T>(
  request: (accessToken: string) => Promise<T>,
): Promise<T> {
  let accessToken = useAuthStore.getState().accessToken;
  if (!accessToken) {
    throw new ApiClientError(401, {
      error: { code: 'UNAUTHORIZED', message: 'Oturum bulunamadı.' },
    });
  }

  try {
    return await request(accessToken);
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 401) {
      const refreshed = await useAuthStore.getState().refreshSession();
      if (refreshed) {
        accessToken = useAuthStore.getState().accessToken;
        if (accessToken) {
          return await request(accessToken);
        }
      }
    }
    throw error;
  }
}

export async function authenticatedRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  return withAuthRetry((accessToken) => apiRequest<T>(path, { ...options, accessToken }));
}

export type { ApiErrorBody };
