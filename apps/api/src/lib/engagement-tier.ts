export const ENGAGEMENT_TIERS = ['new', 'inactive', 'dormant', 'low', 'medium', 'high'] as const;
export type EngagementTier = (typeof ENGAGEMENT_TIERS)[number];

export interface EngagementTierInput {
  createdAt: Date;
  lastSeenAt: Date | null;
  loginCount: number;
  sessionsLast30Days: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const NEW_USER_DAYS = 7;
const DORMANT_DAYS = 30;

export function computeEngagementTier(
  input: EngagementTierInput,
  now = new Date(),
): EngagementTier {
  const sevenDaysAgo = new Date(now.getTime() - NEW_USER_DAYS * DAY_MS);
  const thirtyDaysAgo = new Date(now.getTime() - DORMANT_DAYS * DAY_MS);

  if (input.createdAt >= sevenDaysAgo) {
    return 'new';
  }

  if (input.loginCount <= 1) {
    return 'inactive';
  }

  const lastSeenReference = input.lastSeenAt ?? input.createdAt;
  if (lastSeenReference < thirtyDaysAgo) {
    return 'dormant';
  }

  if (input.sessionsLast30Days >= 16) {
    return 'high';
  }
  if (input.sessionsLast30Days >= 4) {
    return 'medium';
  }
  if (input.sessionsLast30Days >= 1) {
    return 'low';
  }

  return 'low';
}
