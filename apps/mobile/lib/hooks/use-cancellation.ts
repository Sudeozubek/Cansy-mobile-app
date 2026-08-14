import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cancellationApi } from '@/lib/api-client';

export function useCancelSubscription(subscriptionId: string) {
  const queryClient = useQueryClient();

  const open = useMutation({
    mutationFn: () => cancellationApi.open(subscriptionId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['subscriptions', subscriptionId] });
    },
  });

  const confirm = useMutation({
    mutationFn: (body: { eventId: string; result: 'cancelled' | 'not_cancelled' | 'unknown' }) =>
      cancellationApi.confirm(subscriptionId, body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      await queryClient.invalidateQueries({ queryKey: ['subscriptions', subscriptionId] });
    },
  });

  return { open, confirm };
}
