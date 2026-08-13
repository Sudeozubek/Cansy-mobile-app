import { authenticatedRequest } from '@/lib/authenticated-request';

export function deleteAccount(password: string): Promise<void> {
  return authenticatedRequest<void>('/me', {
    method: 'DELETE',
    body: { password },
  });
}
