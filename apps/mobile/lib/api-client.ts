import type {
  ApiErrorBody,
  AuthResponse,
  CancelConfirmResponse,
  CancellationDestinationResponse,
  DashboardResponse,
  PlanPublic,
  ProviderDetail,
  ProviderPublic,
  SubscriptionPublic,
} from '@cansy/shared-types';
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

function withToken(accessToken: string) {
  return {
    get: <T>(path: string) => apiRequest<T>(path, { accessToken }),
    post: <T>(path: string, body: unknown) =>
      apiRequest<T>(path, { method: 'POST', body, accessToken }),
    patch: <T>(path: string, body: unknown) =>
      apiRequest<T>(path, { method: 'PATCH', body, accessToken }),
    delete: (path: string) => apiRequest<void>(path, { method: 'DELETE', accessToken }),
  };
}

export const providersApi = {
  list: (accessToken: string, params?: { q?: string; category?: string }) => {
    const search = new URLSearchParams();
    if (params?.q) search.set('q', params.q);
    if (params?.category) search.set('category', params.category);
    const query = search.toString();
    return withToken(accessToken).get<ProviderPublic[]>(
      `/providers${query ? `?${query}` : ''}`,
    );
  },
  get: (accessToken: string, id: string) =>
    withToken(accessToken).get<ProviderDetail>(`/providers/${id}`),
};

export const subscriptionsApi = {
  list: (accessToken: string) => withToken(accessToken).get<SubscriptionPublic[]>('/subscriptions'),
  get: (accessToken: string, id: string) =>
    withToken(accessToken).get<SubscriptionPublic>(`/subscriptions/${id}`),
  create: (accessToken: string, body: Record<string, unknown>) =>
    withToken(accessToken).post<SubscriptionPublic>('/subscriptions', body),
  delete: (accessToken: string, id: string) => withToken(accessToken).delete(`/subscriptions/${id}`),
};

export const dashboardApi = {
  get: (accessToken: string) => withToken(accessToken).get<DashboardResponse>('/dashboard'),
};

export const cancellationApi = {
  open: (accessToken: string, subscriptionId: string) =>
    withToken(accessToken).post<CancellationDestinationResponse>(
      `/subscriptions/${subscriptionId}/cancel/open`,
      {},
    ),
  confirm: (
    accessToken: string,
    subscriptionId: string,
    body: { eventId: string; result: 'cancelled' | 'not_cancelled' | 'unknown' },
  ) =>
    withToken(accessToken).post<CancelConfirmResponse>(
      `/subscriptions/${subscriptionId}/cancel/confirm`,
      body,
    ),
};

export type { PlanPublic, ProviderPublic, SubscriptionPublic, DashboardResponse };
