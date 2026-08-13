import { postChatCompletion } from '../http.js';
import type { AICompleteOptions, AIMessage, AIProvider } from '../types.js';

export class OpenAIProvider implements AIProvider {
  readonly id = 'openai' as const;

  constructor(
    private readonly apiKey: string | undefined,
    readonly model: string,
  ) {}

  isConfigured(): boolean {
    return Boolean(this.apiKey);
  }

  async complete(messages: AIMessage[], options?: AICompleteOptions): Promise<string> {
    if (!this.apiKey) {
      throw new Error('OpenAI is not configured (OPENAI_API_KEY missing).');
    }

    return postChatCompletion({
      baseUrl: 'https://api.openai.com/v1',
      apiKey: this.apiKey,
      model: this.model,
      messages,
      options,
    });
  }
}
