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

    let lastUserIndex = -1;
    for (let index = 0; index < messages.length; index += 1) {
      if (messages[index]?.role === 'user') {
        lastUserIndex = index;
      }
    }

    const openAiMessages = messages.map((message, index) => {
      if (options?.image && message.role === 'user' && index === lastUserIndex) {
        return {
          role: message.role,
          content: [
            { type: 'text', text: message.content },
            {
              type: 'image_url',
              image_url: {
                url: `data:${options.image.mimeType};base64,${options.image.base64}`,
              },
            },
          ],
        };
      }

      return message;
    });

    return postChatCompletion({
      baseUrl: 'https://api.openai.com/v1',
      apiKey: this.apiKey,
      model: this.model,
      messages: openAiMessages as AIMessage[],
      options,
    });
  }
}
