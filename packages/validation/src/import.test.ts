import { describe, expect, it } from 'vitest';
import {
  confirmImportBodySchema,
  importExtractionResultSchema,
} from './import.js';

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

describe('confirmImportBodySchema', () => {
  it('accepts selections with optional field overrides', () => {
    const result = confirmImportBodySchema.parse({
      selections: [
        {
          candidateId: 'clh123456789012345678901234',
          amount: 149.99,
          billingCycle: 'monthly',
          nextRenewalDate: '2026-09-01',
        },
      ],
    });

    expect(result.selections).toHaveLength(1);
    expect(result.selections[0]?.amount).toBe(149.99);
  });

  it('rejects empty selections', () => {
    expect(() => confirmImportBodySchema.parse({ selections: [] })).toThrow();
  });
});
