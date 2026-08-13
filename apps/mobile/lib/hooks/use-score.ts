import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';

export function useScoreDetail() {
  const isAuthenticated = useAuthStore((state) => Boolean(state.accessToken));

  return useQuery({
    queryKey: ['dashboard', 'score'],
    queryFn: () => dashboardApi.getScore(),
    enabled: isAuthenticated,
  });
}
