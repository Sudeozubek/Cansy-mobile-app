import { useMutation } from '@tanstack/react-query';
import type { ThemePreference, UserPublic } from '@cansy/shared-types';
import { profileApi } from '@/lib/profile-api';
import { useAuthStore } from '@/store/auth-store';

export function useUpdateThemePreference() {
  return useMutation({
    mutationFn: (themePreference: ThemePreference) =>
      profileApi.updateMe({ themePreference }),
    onSuccess: (user: UserPublic) => {
      useAuthStore.setState({ user });
    },
  });
}
