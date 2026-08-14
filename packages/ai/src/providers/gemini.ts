import { fetchWithTimeout } from '../http.js';
import type { AICompleteOptions, AIMessage, AIProvider } from '../types.js';

const GEMINI_TIMEOUT_MS = 45_000;

interface GeminiPart {
  text?: string;
  inline_data?: { mime_type: string; data: string };
}

interface GeminiResponse {
  candidates?: Array<{
    content?: { parts?: GeminiPart[] };
  }>;
  error?: { message?: string; code?: number; status?: string };
}

function mapMessages(
  messages: AIMessage[],
  attachment?: AICompleteOptions['image'] | AICompleteOptions['pdf'],
): {
  systemInstruction?: { parts: Array<{ text: string }> };
  contents: Array<{ role: 'user' | 'model'; parts: GeminiPart[] }>;
} {
  const systemParts: string[] = [];
  const contents: Array<{ role: 'user' | 'model'; parts: GeminiPart[] }> = [];

  for (const message of messages) {
    if (message.role === 'system') {
      systemParts.push(message.content);
      continue;
    }

    contents.push({
      role: message.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: message.content }],
    });
  }

  if (attachment) {
    let userIndex = -1;
    for (let index = contents.length - 1; index >= 0; index -= 1) {
      if (contents[index]?.role === 'user') {
        userIndex = index;
        break;
      }
    }
    if (userIndex >= 0) {
      contents[userIndex]?.parts.push({
        inline_data: {
          mime_type: attachment.mimeType,
          data: attachment.base64,
        },
      });
    }
  }

  return {
    systemInstruction:
      systemParts.length > 0
        ? { parts: [{ text: systemParts.join('\n\n') }] }
        : undefined,
    contents,
  };
}

export class GeminiProvider implements AIProvider {
  readonly id = 'gemini' as const;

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
      throw new Error('Gemini is not configured (GEMINI_API_KEY missing).');
    }

    const { systemInstruction, contents } = mapMessages(
      messages,
      options?.pdf ?? options?.image,
    );
    const url = `${this.baseUrl.replace(/\/$/, '')}/models/${this.model}:generateContent?key=${encodeURIComponent(this.apiKey)}`;

    const response = await fetchWithTimeout(
      url,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(systemInstruction ? { system_instruction: systemInstruction } : {}),
          contents,
          generationConfig: {
            temperature: options?.temperature ?? 0.2,
            maxOutputTokens: options?.maxTokens ?? 2048,
            ...(options?.json ? { responseMimeType: 'application/json' } : {}),
          },
        }),
      },
      GEMINI_TIMEOUT_MS,
    );

    const data = (await response.json()) as GeminiResponse;

    if (!response.ok) {
      throw new Error(data.error?.message ?? `Gemini request failed (${response.status})`);
    }

    const text = data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? '')
      .join('')
      .trim();

    if (!text) {
      throw new Error('Gemini returned empty content');
    }

    return text;
  }
}
