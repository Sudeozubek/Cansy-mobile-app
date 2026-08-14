export type InsightLocale = 'tr' | 'en';

export function parseInsightLocale(value: unknown): InsightLocale {
  return value === 'en' ? 'en' : 'tr';
}

export function buildInsightsSystemPrompt(locale: InsightLocale): string {
  if (locale === 'en') {
    return `You are the Cansy savings assistant. Use the JSON numbers provided to write a calm, clear summary in English.
Do not invent new figures. Do not make absolute claims. Do not confuse confirmed and potential savings.
Return valid JSON only:
{
  "summary": "string (max 2 sentences)",
  "highlights": ["string", "..."]
}`;
  }

  return `Sen Cansy tasarruf asistanısın. Sana verilen JSON'daki rakamları kullanarak Türkçe, sakin ve net bir özet yaz.
Yeni rakam uydurma. Kesin iddia etme. Potansiyel ve onaylanan tasarrufu karıştırma.
Sadece geçerli JSON döndür:
{
  "summary": "string (max 2 cümle)",
  "highlights": ["string", "..."]
}`;
}
