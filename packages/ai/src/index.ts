import { GeminiProvider } from './providers/gemini.js';
import { NvidiaProvider } from './providers/nvidia.js';
import { OpenAIProvider } from './providers/openai.js';
import { AIRouter } from './router.js';
import type { AIConfig, AIProviderStatus } from './types.js';

const DEFAULT_GEMINI_MODEL = 'gemini-3.1-flash-lite';
const DEFAULT_GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';
const DEFAULT_OPENAI_MODEL = 'gpt-4o-mini';
const DEFAULT_NVIDIA_MODEL = 'meta/llama-3.1-8b-instruct';
const DEFAULT_NVIDIA_BASE_URL = 'https://integrate.api.nvidia.com/v1';

export function createAIProviders(config: AIConfig) {
  const gemini = new GeminiProvider(
    config.geminiApiKey,
    config.geminiModel ?? DEFAULT_GEMINI_MODEL,
    config.geminiBaseUrl ?? DEFAULT_GEMINI_BASE_URL,
  );
  const openai = new OpenAIProvider(config.openaiApiKey, config.openaiModel ?? DEFAULT_OPENAI_MODEL);
  const nvidia = new NvidiaProvider(
    config.nvidiaApiKey,
    config.nvidiaModel ?? DEFAULT_NVIDIA_MODEL,
    config.nvidiaBaseUrl ?? DEFAULT_NVIDIA_BASE_URL,
  );

  return { gemini, openai, nvidia };
}

export function createAIRouter(config: AIConfig): AIRouter {
  const { gemini, openai, nvidia } = createAIProviders(config);
  return new AIRouter(config, { gemini, openai, nvidia });
}

export function getAIProviderStatus(config: AIConfig): AIProviderStatus {
  const { gemini, openai, nvidia } = createAIProviders(config);
  return {
    gemini: {
      configured: gemini.isConfigured(),
      model: gemini.model,
      baseUrl: config.geminiBaseUrl ?? DEFAULT_GEMINI_BASE_URL,
    },
    openai: { configured: openai.isConfigured(), model: openai.model },
    nvidia: {
      configured: nvidia.isConfigured(),
      model: nvidia.model,
      baseUrl: config.nvidiaBaseUrl ?? DEFAULT_NVIDIA_BASE_URL,
    },
  };
}

export { AIRouter } from './router.js';
export {
  COMPLEX_TASKS,
  getConfiguredProviderChain,
  getConfiguredProviderChainForTask,
  getNextProviderInChain,
  getProviderChainForTask,
  getTaskTier,
  PROVIDER_CHAIN,
  resolveProviderForTask,
  SIMPLE_TASKS,
  VISION_PROVIDER_CHAIN,
  VISION_TASKS,
  type AICompleteOptions,
  type AICompleteResult,
  type AIConfig,
  type AIMessage,
  type AIProvider,
  type AIProviderId,
  type AIProviderStatus,
  type AITaskKind,
  type AITaskTier,
} from './types.js';
