import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CatalogSuggestionResponse } from '@cansy/shared-types';
import { providersApi } from '@/lib/api-client';

export function useSuggestCatalog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: {
      subscriptionId: string;
      providerName: string;
      planName?: string;
      amount: number;
      currency: string;
      billingCycle: string;
      notes?: string;
    }) => providersApi.suggestCatalog(body),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      void queryClient.invalidateQueries({ queryKey: ['subscription', variables.subscriptionId] });
    },
  });
}

export type { CatalogSuggestionResponse };
