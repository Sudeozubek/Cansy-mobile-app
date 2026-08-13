import { importExtractionResultSchema } from '@cansy/validation';
import { getAIRouter } from '../../lib/ai.js';
import { loadApiEnv } from '@cansy/config';

const SYSTEM_PROMPT = `Sen bir abonelik tespit asistanısın. Verilen metinden yinelenen abonelik ödemelerini çıkar.
Sadece geçerli JSON döndür. Şema:
{
  "candidates": [
    {
      "merchant": "string",
      "amount": number (optional),
      "currency": "TRY|USD|EUR" (optional, default TRY),
      "billingCycle": "weekly|monthly|quarterly|yearly" (optional),
      "nextRenewalDate": "YYYY-MM-DD" (optional),
      "confidence": 0-1 (optional)
    }
  ]
}
Tek seferlik alışverişleri dahil etme. Emin olmadığın kayıtları düşük confidence ile ekle.`;

export async function extractSubscriptionsFromText(documentText: string) {
  const trimmed = documentText.trim().slice(0, 50_000);
  if (!trimmed) {
    return importExtractionResultSchema.parse({ candidates: [] });
  }

  const ai = getAIRouter();
  const result = await ai.complete(
    'import_structured_extract',
    [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Belgeden abonelik adaylarını çıkar:\n\n${trimmed}`,
      },
    ],
    { json: true, temperature: 0.1 },
  );

  const parsed = JSON.parse(result.content) as unknown;
  return importExtractionResultSchema.parse(parsed);
}

export async function extractSubscriptionsFromImage(buffer: Buffer, mimeType: string) {
  const env = loadApiEnv();
  if (!env.OPENAI_API_KEY) {
    throw new Error('Görüntü analizi için OpenAI yapılandırması gerekli.');
  }

  const base64 = buffer.toString('base64');
  const dataUrl = `data:${mimeType};base64,${base64}`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL,
      temperature: 0.1,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Bu ekran görüntüsünden/yüklemesinden yinelenen abonelik ödemelerini çıkar.',
            },
            { type: 'image_url', image_url: { url: dataUrl } },
          ],
        },
      ],
    }),
  });

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
    error?: { message?: string };
  };

  if (!response.ok) {
    throw new Error(data.error?.message ?? 'Görüntü analizi başarısız.');
  }

  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('Görüntü analizinden sonuç alınamadı.');
  }

  return importExtractionResultSchema.parse(JSON.parse(content));
}
