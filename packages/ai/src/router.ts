import {
  getNextProviderInChain,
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
    let providerId: AIProviderId | null = this.resolveProvider(task);
    let lastError: unknown;

    while (providerId) {
      const provider = this.providers[providerId];

      if (!provider.isConfigured()) {
        providerId = getNextProviderInChain(providerId, this.config, task);
        continue;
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
        lastError = error;
        providerId = getNextProviderInChain(providerId, this.config, task);
      }
    }

    if (lastError instanceof Error) {
      throw lastError;
    }
    throw new Error('All configured AI providers failed.');
  }
}
