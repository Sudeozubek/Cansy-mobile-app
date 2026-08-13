import { describe, expect, it } from 'vitest';
import { calculateConfirmedSavings, resolveCancellationDestination } from './cancellation.js';

describe('resolveCancellationDestination', () => {
  it('routes website methods to external url', () => {
    const dest = resolveCancellationDestination({
      method: 'website',
      url: 'https://netflix.com/cancel',
      instructions: null,
      providerName: 'Netflix',
    });
    expect(dest.type).toBe('url');
    expect(dest.url).toBe('https://netflix.com/cancel');
  });

  it('routes app_store to Apple subscriptions', () => {
    const dest = resolveCancellationDestination({
      method: 'app_store',
      url: null,
      instructions: null,
      providerName: 'iCloud+',
    });
    expect(dest.type).toBe('app_store');
    expect(dest.url).toContain('apple.com');
  });
});

describe('calculateConfirmedSavings', () => {
  it('uses one monthly payment for monthly subscriptions', () => {
    expect(calculateConfirmedSavings(649.99, 'monthly')).toBe(649.99);
  });

  it('uses one yearly payment for yearly subscriptions', () => {
    expect(calculateConfirmedSavings(999, 'yearly')).toBe(999);
  });
});
