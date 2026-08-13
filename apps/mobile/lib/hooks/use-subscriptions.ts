import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { subscriptionsApi } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';

export function useSubscriptions() {
  const accessToken = useAuthStore((s) => s.accessToken);

  return useQuery({
    queryKey: ['subscriptions', accessToken],
    queryFn: () => subscriptionsApi.list(accessToken!),
    enabled: Boolean(accessToken),
  });
}

export function useSubscription(id: string) {
  const accessToken = useAuthStore((s) => s.accessToken);

  return useQuery({
    queryKey: ['subscriptions', accessToken, id],
    queryFn: () => subscriptionsApi.get(accessToken!, id),
    enabled: Boolean(accessToken && id),
  });
}

export function useCreateSubscription() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      subscriptionsApi.create(accessToken!, body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useDeleteSubscription() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => subscriptionsApi.delete(accessToken!, id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
