import { getFallbackProvider } from './fallback.js';
import {
  resolveProviderForTask,
  type AICompleteOptions,
  type AICompleteResult,
  type AIConfig,
  type AIMessage,
  type AIProvider,
  type AIProviderId,
  type AITaskKind,
} from './types.js';

export class AIRouter {
  constructor(
    private readonly config: AIConfig,
    private readonly providers: Record<AIProviderId, AIProvider>,
  ) {}

  resolveProvider(task: AITaskKind): AIProviderId {
    return resolveProviderForTask(task, this.config);
  }

  async complete(
    task: AITaskKind,
    messages: AIMessage[],
    options?: AICompleteOptions,
  ): Promise<AICompleteResult> {
    const providerId = this.resolveProvider(task);
    const provider = this.providers[providerId];

    if (!provider.isConfigured()) {
      throw new Error(`AI provider "${providerId}" is not configured.`);
    }

    try {
      const content = await provider.complete(messages, options);
      return {
        content,
        provider: providerId,
        model: provider.model,
        task,
      };
    } catch (error) {
      const fallbackId = getFallbackProvider(providerId, error);
      if (!fallbackId) {
        throw error;
      }

      const fallback = this.providers[fallbackId];
      if (!fallback.isConfigured()) {
        throw error;
      }

      const content = await fallback.complete(messages, options);
      return {
        content,
        provider: fallbackId,
        model: fallback.model,
        task,
      };
    }
  }
}
