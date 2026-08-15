import type { AdminUsersQuery } from '@cansy/validation';
import type { Prisma } from '@prisma/client';

export const DORMANT_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

export function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

type UsersFilterQuery = Pick<
  AdminUsersQuery,
  'status' | 'search' | 'lastLogin' | 'hasSubscription' | 'engagementTier'
>;

export function buildAdminUsersWhere(query: UsersFilterQuery, now = new Date()): Prisma.UserWhereInput {
  const where: Prisma.UserWhereInput = {};

  if (query.status) {
    where.status = query.status;
  } else {
    where.status = { not: 'deleted' };
  }

  if (query.search) {
    where.email = { contains: query.search.toLowerCase(), mode: 'insensitive' };
  }

  if (query.hasSubscription === true) {
    where.subscriptions = { some: {} };
  } else   if (query.hasSubscription === false) {
    where.subscriptions = { none: {} };
  }

  if (query.engagementTier) {
    where.engagementTier = query.engagementTier;
  }

  if (query.lastLogin) {
    const todayStart = startOfUtcDay(now);
    const sevenDaysAgo = new Date(now.getTime() - 7 * DAY_MS);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * DAY_MS);

    switch (query.lastLogin) {
      case 'today':
        where.lastLoginAt = { gte: todayStart };
        break;
      case '7d':
        where.lastLoginAt = { gte: sevenDaysAgo };
        break;
      case '30d':
        where.lastLoginAt = { gte: thirtyDaysAgo };
        break;
      case 'never':
        where.loginCount = { lte: 1 };
        where.createdAt = { lt: sevenDaysAgo };
        break;
      case 'over_30d':
        where.OR = [
          { lastLoginAt: { lt: thirtyDaysAgo } },
          { lastLoginAt: null, createdAt: { lt: thirtyDaysAgo } },
        ];
        break;
    }
  }

  return where;
}
