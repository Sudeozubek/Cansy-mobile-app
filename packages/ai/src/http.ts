import type { AICompleteOptions, AIMessage } from './types.js';

interface ChatCompletionResponse {
  choices?: Array<{ message?: { content?: string | null } }>;
  error?: { message?: string };
}

export async function postChatCompletion(params: {
  baseUrl: string;
  apiKey: string;
  model: string;
  messages: AIMessage[];
  options?: AICompleteOptions;
}): Promise<string> {
  const response = await fetch(`${params.baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${params.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: params.model,
      messages: params.messages,
      temperature: params.options?.temperature ?? 0.2,
      max_tokens: params.options?.maxTokens ?? 2048,
      ...(params.options?.json ? { response_format: { type: 'json_object' } } : {}),
    }),
  });

  const data = (await response.json()) as ChatCompletionResponse;

  if (!response.ok) {
    throw new Error(data.error?.message ?? `AI request failed (${response.status})`);
  }

  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('AI returned empty content');
  }

  return content;
}
