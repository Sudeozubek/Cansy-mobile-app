import { postChatCompletion } from '../http.js';
import type { AICompleteOptions, AIMessage, AIProvider } from '../types.js';

export class NvidiaProvider implements AIProvider {
  readonly id = 'nvidia' as const;

  constructor(
    private readonly apiKey: string | undefined,
    readonly model: string,
    private readonly baseUrl: string,
  ) {}

  isConfigured(): boolean {
    return Boolean(this.apiKey);
  }

  async complete(messages: AIMessage[], options?: AICompleteOptions): Promise<string> {
    if (!this.apiKey) {
      throw new Error('NVIDIA NIM is not configured (NVIDIA_API_KEY missing).');
    }

    return postChatCompletion({
      baseUrl: this.baseUrl,
      apiKey: this.apiKey,
      model: this.model,
      messages,
      options,
    });
  }
}
