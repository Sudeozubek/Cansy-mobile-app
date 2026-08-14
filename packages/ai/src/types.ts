export type AIProviderId = 'gemini' | 'openai' | 'nvidia';

/** Task kinds mapped to provider tiers in the router. */
export type AITaskKind =
  | 'merchant_normalize'
  | 'short_classify'
  | 'field_extract'
  | 'document_extract'
  | 'import_structured_extract'
  | 'image_extract'
  | 'insight_text';

export type AITaskTier = 'simple' | 'complex';

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AICompleteOptions {
  json?: boolean;
  temperature?: number;
  maxTokens?: number;
  image?: { mimeType: string; base64: string };
  pdf?: { mimeType: string; base64: string };
}

export interface AICompleteResult {
  content: string;
  provider: AIProviderId;
  model: string;
  task: AITaskKind;
}

export interface AIProvider {
  readonly id: AIProviderId;
  readonly model: string;
  isConfigured(): boolean;
  complete(messages: AIMessage[], options?: AICompleteOptions): Promise<string>;
}

export interface AIConfig {
  geminiApiKey?: string;
  geminiModel?: string;
  geminiBaseUrl?: string;
  openaiApiKey?: string;
  openaiModel?: string;
  nvidiaApiKey?: string;
  nvidiaBaseUrl?: string;
  nvidiaModel?: string;
}

export interface AIProviderStatus {
  gemini: { configured: boolean; model: string; baseUrl: string };
  openai: { configured: boolean; model: string };
  nvidia: { configured: boolean; model: string; baseUrl: string };
}

/** Preferred provider order — Gemini (free tier) → OpenAI → NVIDIA. */
export const PROVIDER_CHAIN: readonly AIProviderId[] = ['gemini', 'openai', 'nvidia'] as const;

/** Vision tasks need multimodal models — skip text-only NVIDIA fallback. */
export const VISION_PROVIDER_CHAIN: readonly AIProviderId[] = ['gemini', 'openai'] as const;

export const VISION_TASKS: readonly AITaskKind[] = [
  'document_extract',
  'image_extract',
] as const;

function isProviderConfigured(id: AIProviderId, config: AIConfig): boolean {
  switch (id) {
    case 'gemini':
      return Boolean(config.geminiApiKey);
    case 'openai':
      return Boolean(config.openaiApiKey);
    case 'nvidia':
      return Boolean(config.nvidiaApiKey);
    default:
      return false;
  }
}

export function getProviderChainForTask(task: AITaskKind): readonly AIProviderId[] {
  return VISION_TASKS.includes(task) ? VISION_PROVIDER_CHAIN : PROVIDER_CHAIN;
}

export function getConfiguredProviderChain(config: AIConfig): AIProviderId[] {
  return PROVIDER_CHAIN.filter((id) => isProviderConfigured(id, config));
}

export const SIMPLE_TASKS: readonly AITaskKind[] = [
  'merchant_normalize',
  'short_classify',
  'field_extract',
] as const;

export const COMPLEX_TASKS: readonly AITaskKind[] = [
  'document_extract',
  'import_structured_extract',
  'image_extract',
  'insight_text',
] as const;

export function getTaskTier(task: AITaskKind): AITaskTier {
  return SIMPLE_TASKS.includes(task) ? 'simple' : 'complex';
}

export function getConfiguredProviderChainForTask(
  task: AITaskKind,
  config: AIConfig,
): AIProviderId[] {
  return getProviderChainForTask(task).filter((id) => isProviderConfigured(id, config));
}

export function resolveProviderForTask(
  task: AITaskKind,
  config: AIConfig,
): AIProviderId {
  const chain = getConfiguredProviderChainForTask(task, config);
  if (chain.length === 0) {
    throw new Error(
      'No AI provider configured. Set GEMINI_API_KEY, OPENAI_API_KEY and/or NVIDIA_API_KEY.',
    );
  }
  return chain[0]!;
}

export function getNextProviderInChain(
  failedProvider: AIProviderId,
  config: AIConfig,
  task?: AITaskKind,
): AIProviderId | null {
  const chain = task
    ? getConfiguredProviderChainForTask(task, config)
    : getConfiguredProviderChain(config);
  const index = chain.indexOf(failedProvider);
  if (index < 0 || index >= chain.length - 1) {
    return null;
  }
  return chain[index + 1] ?? null;
}
