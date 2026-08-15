import { useAdminSession } from './use-admin-session';

export function useIsAdminActor(): boolean {
  const session = useAdminSession();
  return session?.role === 'admin';
}
