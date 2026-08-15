import { describe, expect, it } from 'vitest';
import { buildAdminUsersWhere, startOfUtcDay } from './admin-users-filters.js';

const NOW = new Date('2026-08-15T12:00:00.000Z');

describe('buildAdminUsersWhere', () => {
  it('excludes deleted users by default', () => {
    expect(buildAdminUsersWhere({}, NOW)).toEqual({ status: { not: 'deleted' } });
  });

  it('filters by status when provided', () => {
    expect(buildAdminUsersWhere({ status: 'suspended' }, NOW)).toMatchObject({
      status: 'suspended',
    });
  });

  it('filters users with subscriptions', () => {
    expect(buildAdminUsersWhere({ hasSubscription: true }, NOW)).toMatchObject({
      subscriptions: { some: {} },
    });
  });

  it('filters users without subscriptions', () => {
    expect(buildAdminUsersWhere({ hasSubscription: false }, NOW)).toMatchObject({
      subscriptions: { none: {} },
    });
  });

  it('filters never-returned users', () => {
    expect(buildAdminUsersWhere({ lastLogin: 'never' }, NOW)).toMatchObject({
      loginCount: { lte: 1 },
      createdAt: { lt: new Date('2026-08-08T12:00:00.000Z') },
    });
  });

  it('filters users who logged in today', () => {
    expect(buildAdminUsersWhere({ lastLogin: 'today' }, NOW)).toMatchObject({
      lastLoginAt: { gte: startOfUtcDay(NOW) },
    });
  });

  it('filters users inactive over 30 days on login', () => {
    expect(buildAdminUsersWhere({ lastLogin: 'over_30d' }, NOW)).toMatchObject({
      OR: [
        { lastLoginAt: { lt: new Date('2026-07-16T12:00:00.000Z') } },
        { lastLoginAt: null, createdAt: { lt: new Date('2026-07-16T12:00:00.000Z') } },
      ],
    });
  });
});
