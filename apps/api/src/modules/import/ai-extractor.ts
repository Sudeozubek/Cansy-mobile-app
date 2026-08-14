import { importExtractionResultSchema } from '@cansy/validation';
import { getAIRouter } from '../../lib/ai.js';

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
  const ai = getAIRouter();
  const result = await ai.complete(
    'image_extract',
    [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: 'Bu ekran görüntüsünden/yüklemesinden yinelenen abonelik ödemelerini çıkar.',
      },
    ],
    {
      json: true,
      temperature: 0.1,
      image: { mimeType, base64: buffer.toString('base64') },
    },
  );

  return importExtractionResultSchema.parse(JSON.parse(result.content));
}

export async function extractSubscriptionsFromPdf(buffer: Buffer) {
  const ai = getAIRouter();
  const result = await ai.complete(
    'document_extract',
    [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: 'Bu PDF belgesinden yinelenen abonelik ödemelerini çıkar.',
      },
    ],
    {
      json: true,
      temperature: 0.1,
      pdf: { mimeType: 'application/pdf', base64: buffer.toString('base64') },
    },
  );

  return importExtractionResultSchema.parse(JSON.parse(result.content));
}
