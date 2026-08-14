import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { SubscriptionPublic } from '@cansy/shared-types';
import { subscriptionsApi } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';

export function useSubscriptions() {
  const isAuthenticated = useAuthStore((s) => Boolean(s.accessToken));

  return useQuery({
    queryKey: ['subscriptions'],
    queryFn: () => subscriptionsApi.list(),
    enabled: isAuthenticated,
  });
}

export function useSubscription(id: string) {
  const isAuthenticated = useAuthStore((s) => Boolean(s.accessToken));

  return useQuery({
    queryKey: ['subscriptions', id],
    queryFn: () => subscriptionsApi.get(id),
    enabled: isAuthenticated && Boolean(id),
    refetchOnWindowFocus: false,
  });
}

export function useCreateSubscription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: Record<string, unknown>) => subscriptionsApi.create(body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useDeleteSubscription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => subscriptionsApi.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['subscriptions'] });
      const previous = queryClient.getQueryData<SubscriptionPublic[]>(['subscriptions']);
      queryClient.setQueryData<SubscriptionPublic[]>(['subscriptions'], (current) =>
        current?.filter((item) => item.id !== id) ?? [],
      );
      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['subscriptions'], context.previous);
      }
    },
    onSettled: (_data, _error, id) => {
      void queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.removeQueries({ queryKey: ['subscriptions', id] });
    },
  });
}

export function useUpdateSubscription(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: Record<string, unknown>) => subscriptionsApi.update(id, body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      await queryClient.invalidateQueries({ queryKey: ['subscriptions', id] });
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
