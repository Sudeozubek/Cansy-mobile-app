import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';

export function useDashboard() {
  const isAuthenticated = useAuthStore((s) => Boolean(s.accessToken));

  return useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardApi.get(),
    enabled: isAuthenticated,
  });
}
