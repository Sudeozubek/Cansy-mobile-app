import { describe, expect, it } from 'vitest';
import { AIRouter } from './router.js';
import {
  getTaskTier,
  resolveProviderForTask,
  type AIConfig,
} from './types.js';

const config: AIConfig = {
  openaiApiKey: 'sk-test',
  nvidiaApiKey: 'nvapi-test',
};

describe('resolveProviderForTask', () => {
  it('routes simple tasks to NVIDIA when available', () => {
    expect(resolveProviderForTask('merchant_normalize', config)).toBe('nvidia');
    expect(resolveProviderForTask('short_classify', config)).toBe('nvidia');
  });

  it('routes complex tasks to OpenAI when available', () => {
    expect(resolveProviderForTask('document_extract', config)).toBe('openai');
    expect(resolveProviderForTask('import_structured_extract', config)).toBe('openai');
  });

  it('falls back to NVIDIA for complex tasks when OpenAI missing', () => {
    expect(resolveProviderForTask('document_extract', { nvidiaApiKey: 'nvapi-test' })).toBe(
      'nvidia',
    );
  });

  it('throws when no provider configured', () => {
    expect(() => resolveProviderForTask('merchant_normalize', {})).toThrow(/No AI provider/);
  });
});

describe('getTaskTier', () => {
  it('classifies known tasks', () => {
    expect(getTaskTier('field_extract')).toBe('simple');
    expect(getTaskTier('insight_text')).toBe('complex');
  });
});

describe('AIRouter', () => {
  it('delegates to the resolved provider', async () => {
    const openai = {
      id: 'openai' as const,
      model: 'gpt-test',
      isConfigured: () => true,
      complete: async () => '{"ok":true}',
    };
    const nvidia = {
      id: 'nvidia' as const,
      model: 'llama-test',
      isConfigured: () => true,
      complete: async () => 'nvidia-response',
    };

    const router = new AIRouter(config, { openai, nvidia });

    const simple = await router.complete('merchant_normalize', [
      { role: 'user', content: 'normalize Netflix' },
    ]);
    expect(simple.provider).toBe('nvidia');
    expect(simple.content).toBe('nvidia-response');

    const complex = await router.complete('document_extract', [
      { role: 'user', content: 'extract subscriptions' },
    ]);
    expect(complex.provider).toBe('openai');
    expect(complex.content).toBe('{"ok":true}');
  });

  it('falls back to NVIDIA when OpenAI reports no credits', async () => {
    const openai = {
      id: 'openai' as const,
      model: 'gpt-test',
      isConfigured: () => true,
      complete: async () => {
        throw new Error(
          'You have no credits remaining. Add credits at https://platform.openai.com/settings/organization/billing/.',
        );
      },
    };
    const nvidia = {
      id: 'nvidia' as const,
      model: 'llama-test',
      isConfigured: () => true,
      complete: async () => '{"candidates":[]}',
    };

    const router = new AIRouter(config, { openai, nvidia });

    const result = await router.complete('import_structured_extract', [
      { role: 'user', content: 'extract' },
    ]);

    expect(result.provider).toBe('nvidia');
    expect(result.content).toBe('{"candidates":[]}');
  });

  it('does not fall back to NVIDIA for non-billing OpenAI errors', async () => {
    const openai = {
      id: 'openai' as const,
      model: 'gpt-test',
      isConfigured: () => true,
      complete: async () => {
        throw new Error('Invalid JSON in request body');
      },
    };
    const nvidia = {
      id: 'nvidia' as const,
      model: 'llama-test',
      isConfigured: () => true,
      complete: async () => '{"candidates":[]}',
    };

    const router = new AIRouter(config, { openai, nvidia });

    await expect(
      router.complete('import_structured_extract', [{ role: 'user', content: 'extract' }]),
    ).rejects.toThrow('Invalid JSON in request body');
  });
});
