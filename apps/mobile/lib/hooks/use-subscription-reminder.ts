import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { SubscriptionReminderResponse } from '@cansy/shared-types';
import { authenticatedRequest } from '@/lib/authenticated-request';

export function useSubscriptionReminder(subscriptionId: string) {
  return useQuery({
    queryKey: ['subscription-reminder', subscriptionId],
    queryFn: () =>
      authenticatedRequest<SubscriptionReminderResponse>(
        `/subscriptions/${subscriptionId}/reminder`,
      ),
    enabled: Boolean(subscriptionId),
  });
}

export function useUpdateSubscriptionReminder(subscriptionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: { daysBefore: number; enabled: boolean }) =>
      authenticatedRequest<SubscriptionReminderResponse>(
        `/subscriptions/${subscriptionId}/reminder`,
        { method: 'PATCH', body },
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['subscription-reminder', subscriptionId],
      });
    },
  });
}
