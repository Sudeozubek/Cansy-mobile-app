import { describe, expect, it } from 'vitest';
import { detectRecurringFromStatementText } from '@cansy/domain';

describe('import extraction pipeline (deterministic)', () => {
  it('detects recurring charges from statement-like text', () => {
    const candidates = detectRecurringFromStatementText(`
01.06.2026 SPOTIFY ABONELIK 64,99 TRY
01.07.2026 SPOTIFY ABONELIK 64,99 TRY
01.08.2026 SPOTIFY ABONELIK 64,99 TRY
    `);

    expect(candidates).toHaveLength(1);
    expect(candidates[0]?.merchant).toContain('SPOTIFY');
    expect(candidates[0]?.confidence).toBeGreaterThanOrEqual(0.75);
  });
});
