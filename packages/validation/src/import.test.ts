import { describe, expect, it } from 'vitest';
import { importExtractionResultSchema } from './import.js';

describe('importExtractionResultSchema', () => {
  it('accepts valid extraction payload', () => {
    const result = importExtractionResultSchema.parse({
      candidates: [
        {
          merchant: 'Netflix',
          amount: 299,
          currency: 'TRY',
          billingCycle: 'monthly',
          nextRenewalDate: '2026-08-20',
          confidence: 0.9,
        },
      ],
    });

    expect(result.candidates).toHaveLength(1);
  });

  it('rejects empty merchant', () => {
    expect(() =>
      importExtractionResultSchema.parse({
        candidates: [{ merchant: '' }],
      }),
    ).toThrow();
  });
});
