import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';

export function useDashboard() {
  const accessToken = useAuthStore((s) => s.accessToken);

  return useQuery({
    queryKey: ['dashboard', accessToken],
    queryFn: () => dashboardApi.get(accessToken!),
    enabled: Boolean(accessToken),
  });
}
