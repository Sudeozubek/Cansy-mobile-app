import { describe, expect, it } from 'vitest';
import { getNextProviderInChain, type AIConfig } from './types.js';
import { isOpenAIBillingOrQuotaError } from './fallback.js';

const config: AIConfig = {
  geminiApiKey: 'gemini-test',
  openaiApiKey: 'sk-test',
  nvidiaApiKey: 'nvapi-test',
};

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

describe('getNextProviderInChain', () => {
  it('chains openai after gemini failure', () => {
    expect(getNextProviderInChain('gemini', config)).toBe('openai');
  });

  it('returns null after nvidia', () => {
    expect(getNextProviderInChain('nvidia', config)).toBeNull();
  });
});
