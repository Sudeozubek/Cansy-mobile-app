import { useQuery } from '@tanstack/react-query';
import { providersApi } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';

export function useProviders(search: string) {
  const accessToken = useAuthStore((s) => s.accessToken);

  return useQuery({
    queryKey: ['providers', accessToken, search],
    queryFn: () => providersApi.list(accessToken!, { q: search || undefined }),
    enabled: Boolean(accessToken),
  });
}

export function useProvider(id: string) {
  const accessToken = useAuthStore((s) => s.accessToken);

  return useQuery({
    queryKey: ['providers', accessToken, id],
    queryFn: () => providersApi.get(accessToken!, id),
    enabled: Boolean(accessToken && id),
  });
}
