import type { ThemePreference, UserPublic } from '@cansy/shared-types';
import { authenticatedRequest } from '@/lib/authenticated-request';

export const profileApi = {
  updateMe: (body: { themePreference?: ThemePreference }) =>
    authenticatedRequest<UserPublic>('/me', { method: 'PATCH', body }),
};
