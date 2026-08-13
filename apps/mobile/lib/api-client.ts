import type {
  CancelConfirmResponse,
  CancellationDestinationResponse,
  DashboardResponse,
  PlanPublic,
  ProviderDetail,
  ProviderPublic,
  RenewalsResponse,
  ScoreDetailResponse,
  SubscriptionPublic,
} from '@cansy/shared-types';
import { authenticatedRequest } from '@/lib/authenticated-request';

export { ApiClientError, apiRequest } from './api-request';
export { authApi } from './auth-api';

export const providersApi = {
  list: (params?: { q?: string; category?: string }) => {
    const search = new URLSearchParams();
    if (params?.q) search.set('q', params.q);
    if (params?.category) search.set('category', params.category);
    const query = search.toString();
    return authenticatedRequest<ProviderPublic[]>(
      `/providers${query ? `?${query}` : ''}`,
    );
  },
  get: (id: string) => authenticatedRequest<ProviderDetail>(`/providers/${id}`),
  suggestCatalog: (body: Record<string, unknown>) =>
    authenticatedRequest<import('@cansy/shared-types').CatalogSuggestionResponse>(
      '/providers/suggestions',
      { method: 'POST', body },
    ),
};

export const subscriptionsApi = {
  list: () => authenticatedRequest<SubscriptionPublic[]>('/subscriptions'),
  get: (id: string) => authenticatedRequest<SubscriptionPublic>(`/subscriptions/${id}`),
  create: (body: Record<string, unknown>) =>
    authenticatedRequest<SubscriptionPublic>('/subscriptions', { method: 'POST', body }),
  update: (id: string, body: Record<string, unknown>) =>
    authenticatedRequest<SubscriptionPublic>(`/subscriptions/${id}`, { method: 'PATCH', body }),
  delete: (id: string) =>
    authenticatedRequest<void>(`/subscriptions/${id}`, { method: 'DELETE' }),
};

export const dashboardApi = {
  get: () => authenticatedRequest<DashboardResponse>('/dashboard'),
  getRenewals: () => authenticatedRequest<RenewalsResponse>('/dashboard/renewals'),
  getScore: () => authenticatedRequest<ScoreDetailResponse>('/dashboard/score'),
};

export const cancellationApi = {
  open: (subscriptionId: string) =>
    authenticatedRequest<CancellationDestinationResponse>(
      `/subscriptions/${subscriptionId}/cancel/open`,
      { method: 'POST', body: {} },
    ),
  confirm: (
    subscriptionId: string,
    body: { eventId: string; result: 'cancelled' | 'not_cancelled' | 'unknown' },
  ) =>
    authenticatedRequest<CancelConfirmResponse>(
      `/subscriptions/${subscriptionId}/cancel/confirm`,
      { method: 'POST', body },
    ),
};

export type {
  PlanPublic,
  ProviderPublic,
  SubscriptionPublic,
  DashboardResponse,
  RenewalsResponse,
  ScoreDetailResponse,
};
