import { useQuery } from '@tanstack/react-query';
import { providersApi } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';

export function useProviders(search: string) {
  const isAuthenticated = useAuthStore((s) => Boolean(s.accessToken));

  return useQuery({
    queryKey: ['providers', search],
    queryFn: () => providersApi.list({ q: search || undefined }),
    enabled: isAuthenticated,
  });
}

export function useProvider(id: string) {
  const isAuthenticated = useAuthStore((s) => Boolean(s.accessToken));

  return useQuery({
    queryKey: ['providers', id],
    queryFn: () => providersApi.get(id),
    enabled: isAuthenticated && Boolean(id),
  });
}
