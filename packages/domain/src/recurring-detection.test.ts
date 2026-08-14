import { describe, expect, it } from 'vitest';
import {
  detectRecurringCandidates,
  detectRecurringFromStatementText,
  normalizeMerchantKey,
  parseStatementLines,
} from './recurring-detection.js';

describe('parseStatementLines', () => {
  it('parses Turkish statement rows with date, merchant and amount', () => {
    const lines = parseStatementLines(`
14.08.2026 SPOTIFY ABONELIK 64,99 TRY
14.07.2026 SPOTIFY ABONELIK 64,99 TRY
05.08.2026 MARKET ALISVERIS 245,50 TL
    `);

    expect(lines).toHaveLength(3);
    expect(lines[0]).toMatchObject({
      merchant: 'SPOTIFY ABONELIK',
      amount: 64.99,
      currency: 'TRY',
      date: '2026-08-14',
    });
  });
});

describe('detectRecurringCandidates', () => {
  it('detects recurring merchants with at least two similar charges', () => {
    const candidates = detectRecurringFromStatementText(`
01.06.2026 NETFLIX.COM 149,99 TRY
01.07.2026 NETFLIX.COM 149,99 TRY
01.08.2026 NETFLIX.COM 149,99 TRY
12.08.2026 UBER TRIP 189,00 TRY
    `);

    expect(candidates).toHaveLength(1);
    expect(candidates[0]).toMatchObject({
      merchant: 'NETFLIX.COM',
      amount: 149.99,
      billingCycle: 'monthly',
      occurrenceCount: 3,
    });
    expect(candidates[0]?.confidence).toBeGreaterThan(0.7);
  });

  it('ignores one-off purchases', () => {
    const candidates = detectRecurringCandidates(
      parseStatementLines('12.08.2026 AMAZON MARKET 320,00 TRY'),
    );
    expect(candidates).toHaveLength(0);
  });
});

describe('normalizeMerchantKey', () => {
  it('normalizes punctuation and casing', () => {
    expect(normalizeMerchantKey('Spotify® Premium')).toBe('SPOTIFY PREMIUM');
  });
});
