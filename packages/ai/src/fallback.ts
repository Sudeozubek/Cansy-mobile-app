import type { AIProviderId } from './types.js';

/** OpenAI billing, quota, or credit exhaustion — safe to retry on NVIDIA. */
export function isOpenAIBillingOrQuotaError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;

  const msg = error.message.toLowerCase();
  return (
    msg.includes('credit') ||
    msg.includes('billing') ||
    msg.includes('quota') ||
    msg.includes('insufficient') ||
    msg.includes('payment required') ||
    msg.includes('exceeded your current')
  );
}

export function getFallbackProvider(
  failedProvider: AIProviderId,
  error: unknown,
): AIProviderId | null {
  if (failedProvider === 'openai' && isOpenAIBillingOrQuotaError(error)) {
    return 'nvidia';
  }
  return null;
}
