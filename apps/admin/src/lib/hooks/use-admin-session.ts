import { useEffect, useState } from 'react';
import type { AdminSessionInfo } from '@cansy/shared-types';
import { adminApiRequest } from '../api';

export function useAdminSession(): AdminSessionInfo | null {
  const [session, setSession] = useState<AdminSessionInfo | null>(null);

  useEffect(() => {
    void adminApiRequest<AdminSessionInfo>('/admin/session')
      .then(setSession)
      .catch(() => setSession(null));
  }, []);

  return session;
}
