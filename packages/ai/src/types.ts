export type AIProviderId = 'openai' | 'nvidia';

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
  openaiApiKey?: string;
  openaiModel?: string;
  nvidiaApiKey?: string;
  nvidiaBaseUrl?: string;
  nvidiaModel?: string;
}

export interface AIProviderStatus {
  openai: { configured: boolean; model: string };
  nvidia: { configured: boolean; model: string; baseUrl: string };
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

export function resolveProviderForTask(
  task: AITaskKind,
  config: AIConfig,
): AIProviderId {
  const tier = getTaskTier(task);
  if (tier === 'simple' && config.nvidiaApiKey) return 'nvidia';
  if (config.openaiApiKey) return 'openai';
  if (config.nvidiaApiKey) return 'nvidia';
  throw new Error('No AI provider configured. Set OPENAI_API_KEY and/or NVIDIA_API_KEY.');
}
