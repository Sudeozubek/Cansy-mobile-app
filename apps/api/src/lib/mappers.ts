import type { ThemePreference, UserPublic } from '@cansy/shared-types';
import type { User } from '@prisma/client';

export function toUserPublic(user: User): UserPublic {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    preferredCurrency: user.preferredCurrency as UserPublic['preferredCurrency'],
    timezone: user.timezone,
    themePreference: user.themePreference as ThemePreference,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}
