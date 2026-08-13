import type { ApiErrorBody } from '@cansy/shared-types';
import { ApiClientError, apiRequest } from '@/lib/api-request';
import { useAuthStore } from '@/store/auth-store';

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
}

export async function authenticatedRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const attempt = async (accessToken: string) =>
    apiRequest<T>(path, { ...options, accessToken });

  let accessToken = useAuthStore.getState().accessToken;
  if (!accessToken) {
    throw new ApiClientError(401, {
      error: { code: 'UNAUTHORIZED', message: 'Oturum bulunamadı.' },
    });
  }

  try {
    return await attempt(accessToken);
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 401) {
      const refreshed = await useAuthStore.getState().refreshSession();
      if (refreshed) {
        accessToken = useAuthStore.getState().accessToken;
        if (accessToken) {
          return await attempt(accessToken);
        }
      }
    }
    throw error;
  }
}

export type { ApiErrorBody };
