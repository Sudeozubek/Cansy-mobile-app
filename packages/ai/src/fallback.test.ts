import { describe, expect, it } from 'vitest';
import { getFallbackProvider, isOpenAIBillingOrQuotaError } from './fallback.js';

describe('isOpenAIBillingOrQuotaError', () => {
  it('detects credit exhaustion messages', () => {
    expect(
      isOpenAIBillingOrQuotaError(
        new Error(
          'You have no credits remaining. Add credits at https://platform.openai.com/settings/organization/billing/.',
        ),
      ),
    ).toBe(true);
  });

  it('detects quota exceeded messages', () => {
    expect(
      isOpenAIBillingOrQuotaError(new Error('You exceeded your current quota, please check your plan and billing details.')),
    ).toBe(true);
  });

  it('ignores unrelated errors', () => {
    expect(isOpenAIBillingOrQuotaError(new Error('Invalid model name'))).toBe(false);
  });
});

describe('getFallbackProvider', () => {
  it('returns nvidia for openai billing errors', () => {
    expect(
      getFallbackProvider('openai', new Error('You have no credits remaining.')),
    ).toBe('nvidia');
  });

  it('returns null for nvidia failures', () => {
    expect(getFallbackProvider('nvidia', new Error('no credits'))).toBeNull();
  });
});
