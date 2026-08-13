import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cancellationApi } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';

export function useCancelSubscription(subscriptionId: string) {
  const accessToken = useAuthStore((s) => s.accessToken);
  const queryClient = useQueryClient();

  const open = useMutation({
    mutationFn: () => cancellationApi.open(accessToken!, subscriptionId),
  });

  const confirm = useMutation({
    mutationFn: (body: { eventId: string; result: 'cancelled' | 'not_cancelled' | 'unknown' }) =>
      cancellationApi.confirm(accessToken!, subscriptionId, body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      await queryClient.invalidateQueries({ queryKey: ['subscriptions', accessToken, subscriptionId] });
    },
  });

  return { open, confirm };
}
