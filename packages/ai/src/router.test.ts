import { describe, expect, it } from 'vitest';
import { AIRouter } from './router.js';
import {
  getConfiguredProviderChain,
  getConfiguredProviderChainForTask,
  getNextProviderInChain,
  getTaskTier,
  resolveProviderForTask,
  type AIConfig,
} from './types.js';

const config: AIConfig = {
  geminiApiKey: 'gemini-test',
  openaiApiKey: 'sk-test',
  nvidiaApiKey: 'nvapi-test',
};

describe('getConfiguredProviderChain', () => {
  it('orders providers gemini → openai → nvidia', () => {
    expect(getConfiguredProviderChain(config)).toEqual(['gemini', 'openai', 'nvidia']);
  });

  it('skips missing providers', () => {
    expect(getConfiguredProviderChain({ openaiApiKey: 'sk-test' })).toEqual(['openai']);
  });
});

describe('resolveProviderForTask', () => {
  it('prefers gemini for all tasks when configured', () => {
    expect(resolveProviderForTask('merchant_normalize', config)).toBe('gemini');
    expect(resolveProviderForTask('import_structured_extract', config)).toBe('gemini');
  });

  it('falls back to openai when gemini missing', () => {
    expect(resolveProviderForTask('document_extract', { openaiApiKey: 'sk-test' })).toBe('openai');
  });

  it('falls back to nvidia when only nvidia configured for text tasks', () => {
    expect(resolveProviderForTask('merchant_normalize', { nvidiaApiKey: 'nvapi-test' })).toBe(
      'nvidia',
    );
  });

  it('throws for vision tasks when only nvidia configured', () => {
    expect(() =>
      resolveProviderForTask('document_extract', { nvidiaApiKey: 'nvapi-test' }),
    ).toThrow(/No AI provider/);
  });

  it('throws when no provider configured', () => {
    expect(() => resolveProviderForTask('merchant_normalize', {})).toThrow(/No AI provider/);
  });
});

describe('getNextProviderInChain', () => {
  it('returns the next configured provider', () => {
    expect(getNextProviderInChain('gemini', config)).toBe('openai');
    expect(getNextProviderInChain('openai', config)).toBe('nvidia');
    expect(getNextProviderInChain('nvidia', config)).toBeNull();
  });

  it('skips nvidia for vision tasks', () => {
    expect(getNextProviderInChain('gemini', config, 'image_extract')).toBe('openai');
    expect(getNextProviderInChain('openai', config, 'image_extract')).toBeNull();
  });
});

describe('getConfiguredProviderChainForTask', () => {
  it('excludes nvidia for image extraction', () => {
    expect(getConfiguredProviderChainForTask('image_extract', config)).toEqual([
      'gemini',
      'openai',
    ]);
  });
});

describe('getTaskTier', () => {
  it('classifies known tasks', () => {
    expect(getTaskTier('field_extract')).toBe('simple');
    expect(getTaskTier('insight_text')).toBe('complex');
  });
});

describe('AIRouter', () => {
  it('delegates to gemini first', async () => {
    const gemini = {
      id: 'gemini' as const,
      model: 'gemini-test',
      isConfigured: () => true,
      complete: async () => '{"ok":true}',
    };
    const openai = {
      id: 'openai' as const,
      model: 'gpt-test',
      isConfigured: () => true,
      complete: async () => '{"openai":true}',
    };
    const nvidia = {
      id: 'nvidia' as const,
      model: 'llama-test',
      isConfigured: () => true,
      complete: async () => 'nvidia-response',
    };

    const router = new AIRouter(config, { gemini, openai, nvidia });

    const result = await router.complete('import_structured_extract', [
      { role: 'user', content: 'extract subscriptions' },
    ]);
    expect(result.provider).toBe('gemini');
    expect(result.content).toBe('{"ok":true}');
  });

  it('falls back to openai when gemini fails', async () => {
    const gemini = {
      id: 'gemini' as const,
      model: 'gemini-test',
      isConfigured: () => true,
      complete: async () => {
        throw new Error('Gemini quota exceeded');
      },
    };
    const openai = {
      id: 'openai' as const,
      model: 'gpt-test',
      isConfigured: () => true,
      complete: async () => '{"candidates":[]}',
    };
    const nvidia = {
      id: 'nvidia' as const,
      model: 'llama-test',
      isConfigured: () => true,
      complete: async () => 'nvidia-response',
    };

    const router = new AIRouter(config, { gemini, openai, nvidia });

    const result = await router.complete('import_structured_extract', [
      { role: 'user', content: 'extract' },
    ]);

    expect(result.provider).toBe('openai');
    expect(result.content).toBe('{"candidates":[]}');
  });

  it('falls back to nvidia when gemini and openai fail', async () => {
    const gemini = {
      id: 'gemini' as const,
      model: 'gemini-test',
      isConfigured: () => true,
      complete: async () => {
        throw new Error('Gemini unavailable');
      },
    };
    const openai = {
      id: 'openai' as const,
      model: 'gpt-test',
      isConfigured: () => true,
      complete: async () => {
        throw new Error('You have no credits remaining.');
      },
    };
    const nvidia = {
      id: 'nvidia' as const,
      model: 'llama-test',
      isConfigured: () => true,
      complete: async () => '{"candidates":[]}',
    };

    const router = new AIRouter(config, { gemini, openai, nvidia });

    const result = await router.complete('import_structured_extract', [
      { role: 'user', content: 'extract' },
    ]);

    expect(result.provider).toBe('nvidia');
    expect(result.content).toBe('{"candidates":[]}');
  });

  it('throws when all providers fail', async () => {
    const gemini = {
      id: 'gemini' as const,
      model: 'gemini-test',
      isConfigured: () => true,
      complete: async () => {
        throw new Error('Gemini down');
      },
    };
    const openai = {
      id: 'openai' as const,
      model: 'gpt-test',
      isConfigured: () => true,
      complete: async () => {
        throw new Error('OpenAI down');
      },
    };
    const nvidia = {
      id: 'nvidia' as const,
      model: 'llama-test',
      isConfigured: () => true,
      complete: async () => {
        throw new Error('NVIDIA down');
      },
    };

    const router = new AIRouter(config, { gemini, openai, nvidia });

    await expect(
      router.complete('import_structured_extract', [{ role: 'user', content: 'extract' }]),
    ).rejects.toThrow('NVIDIA down');
  });
});
