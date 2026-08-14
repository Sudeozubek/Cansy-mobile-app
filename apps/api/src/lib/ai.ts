import { createAIRouter, getAIProviderStatus, type AIConfig, type AIRouter } from '@cansy/ai';
import { loadApiEnv } from '@cansy/config';

export function getAIConfig(env = loadApiEnv()): AIConfig {
  return {
    geminiApiKey: env.GEMINI_API_KEY,
    geminiModel: env.GEMINI_MODEL,
    geminiBaseUrl: env.GEMINI_API_BASE_URL,
    openaiApiKey: env.OPENAI_API_KEY,
    openaiModel: env.OPENAI_MODEL,
    nvidiaApiKey: env.NVIDIA_API_KEY,
    nvidiaBaseUrl: env.NVIDIA_API_BASE_URL,
    nvidiaModel: env.NVIDIA_MODEL,
  };
}

let routerInstance: AIRouter | null = null;

export function getAIRouter(env = loadApiEnv()): AIRouter {
  if (!routerInstance) {
    routerInstance = createAIRouter(getAIConfig(env));
  }
  return routerInstance;
}

export function getAIRouterStatus(env = loadApiEnv()) {
  return getAIProviderStatus(getAIConfig(env));
}
