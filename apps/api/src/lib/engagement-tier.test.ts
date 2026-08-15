import { describe, expect, it } from 'vitest';
import { computeEngagementTier } from './engagement-tier.js';

const NOW = new Date('2026-08-15T12:00:00.000Z');

function daysAgo(days: number): Date {
  return new Date(NOW.getTime() - days * 24 * 60 * 60 * 1000);
}

describe('computeEngagementTier', () => {
  it('returns new for users registered within 7 days', () => {
    expect(
      computeEngagementTier(
        {
          createdAt: daysAgo(3),
          lastSeenAt: daysAgo(1),
          loginCount: 10,
          sessionsLast30Days: 20,
        },
        NOW,
      ),
    ).toBe('new');
  });

  it('returns inactive when registered over 7 days with one login', () => {
    expect(
      computeEngagementTier(
        {
          createdAt: daysAgo(20),
          lastSeenAt: daysAgo(20),
          loginCount: 1,
          sessionsLast30Days: 1,
        },
        NOW,
      ),
    ).toBe('inactive');
  });

  it('returns dormant when last seen over 30 days ago', () => {
    expect(
      computeEngagementTier(
        {
          createdAt: daysAgo(90),
          lastSeenAt: daysAgo(45),
          loginCount: 5,
          sessionsLast30Days: 0,
        },
        NOW,
      ),
    ).toBe('dormant');
  });

  it('returns low for 1-3 sessions in last 30 days', () => {
    expect(
      computeEngagementTier(
        {
          createdAt: daysAgo(60),
          lastSeenAt: daysAgo(2),
          loginCount: 4,
          sessionsLast30Days: 2,
        },
        NOW,
      ),
    ).toBe('low');
  });

  it('returns medium for 4-15 sessions', () => {
    expect(
      computeEngagementTier(
        {
          createdAt: daysAgo(60),
          lastSeenAt: daysAgo(1),
          loginCount: 10,
          sessionsLast30Days: 8,
        },
        NOW,
      ),
    ).toBe('medium');
  });

  it('returns high for 16+ sessions', () => {
    expect(
      computeEngagementTier(
        {
          createdAt: daysAgo(60),
          lastSeenAt: daysAgo(1),
          loginCount: 20,
          sessionsLast30Days: 16,
        },
        NOW,
      ),
    ).toBe('high');
  });
});
