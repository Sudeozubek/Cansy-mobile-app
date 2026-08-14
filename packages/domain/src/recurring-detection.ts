import type { BillingCycle } from '@cansy/shared-types';

export interface ParsedTransaction {
  merchant: string;
  amount: number;
  currency: string;
  date: string | null;
}

export interface RecurringCandidate {
  merchant: string;
  amount: number;
  currency: string;
  billingCycle: BillingCycle;
  nextRenewalDate?: string;
  confidence: number;
  occurrenceCount: number;
}

const CURRENCY_MARKERS = /(?:₺|TRY|TL)\b/i;
const DATE_PATTERN =
  /\b(\d{1,2}[./]\d{1,2}[./]\d{2,4}|\d{4}-\d{2}-\d{2})\b/;
const AMOUNT_PATTERN =
  /(?:₺|TRY\s*)?(-?\d{1,3}(?:[.\s]\d{3})*(?:,\d{2})|-?\d+(?:\.\d{2})?)\s*(?:TRY|TL|₺)?/i;

function parseTurkishAmount(raw: string): number | null {
  const cleaned = raw.replace(/\s/g, '').replace(/₺/g, '');
  if (cleaned.includes(',') && cleaned.includes('.')) {
    const normalized = cleaned.replace(/\./g, '').replace(',', '.');
    const value = Number.parseFloat(normalized);
    return Number.isFinite(value) ? Math.abs(value) : null;
  }
  if (cleaned.includes(',')) {
    const value = Number.parseFloat(cleaned.replace(',', '.'));
    return Number.isFinite(value) ? Math.abs(value) : null;
  }
  const value = Number.parseFloat(cleaned);
  return Number.isFinite(value) ? Math.abs(value) : null;
}

function normalizeDate(raw: string): string | null {
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return raw;
  }
  const parts = raw.split(/[./]/);
  if (parts.length !== 3) return null;
  const day = Number(parts[0]);
  const month = Number(parts[1]);
  let year = Number(parts[2]);
  if (year < 100) year += 2000;
  if (!day || !month || !year) return null;
  return `${year.toString().padStart(4, '0')}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
}

export function normalizeMerchantKey(merchant: string): string {
  return merchant
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function inferBillingCycle(dayGaps: number[]): BillingCycle {
  if (dayGaps.length === 0) return 'monthly';
  const average = dayGaps.reduce((sum, gap) => sum + gap, 0) / dayGaps.length;
  if (average <= 10) return 'weekly';
  if (average <= 45) return 'monthly';
  if (average <= 120) return 'quarterly';
  return 'yearly';
}

function amountsMatch(a: number, b: number): boolean {
  const tolerance = Math.max(1, a * 0.05);
  return Math.abs(a - b) <= tolerance;
}

/** Parse bank/statement text lines into debit-like transactions. */
export function parseStatementLines(text: string): ParsedTransaction[] {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length >= 8);

  const transactions: ParsedTransaction[] = [];

  for (const line of lines) {
    const dateMatch = line.match(DATE_PATTERN);
    const date = dateMatch ? normalizeDate(dateMatch[1] ?? '') : null;

    let workingLine = line;
    if (dateMatch) {
      workingLine = workingLine.replace(dateMatch[0], ' ');
    }

    const amountMatch = workingLine.match(AMOUNT_PATTERN);
    if (!amountMatch) continue;

    const amount = parseTurkishAmount(amountMatch[1] ?? '');
    if (!amount || amount <= 0 || amount > 1_000_000) continue;

    let merchant = workingLine.replace(AMOUNT_PATTERN, '').replace(CURRENCY_MARKERS, '').trim();
    merchant = merchant.replace(/\s{2,}/g, ' ').trim();

    if (merchant.length < 2) continue;

    const currency = CURRENCY_MARKERS.test(line) || line.includes('₺') ? 'TRY' : 'TRY';
    transactions.push({ merchant, amount, currency, date });
  }

  return transactions;
}

/** Detect recurring subscription-like charges (min 2 similar occurrences). */
export function detectRecurringCandidates(
  transactions: ParsedTransaction[],
  options: { minOccurrences?: number } = {},
): RecurringCandidate[] {
  const minOccurrences = options.minOccurrences ?? 2;
  const groups = new Map<string, ParsedTransaction[]>();

  for (const tx of transactions) {
    const key = normalizeMerchantKey(tx.merchant);
    if (!key) continue;
    const bucket = groups.get(key) ?? [];
    bucket.push(tx);
    groups.set(key, bucket);
  }

  const candidates: RecurringCandidate[] = [];

  for (const [, items] of groups) {
    const amountClusters: ParsedTransaction[][] = [];

    for (const item of items) {
      const cluster = amountClusters.find((group) => amountsMatch(group[0]?.amount ?? 0, item.amount));
      if (cluster) {
        cluster.push(item);
      } else {
        amountClusters.push([item]);
      }
    }

    for (const cluster of amountClusters) {
      if (cluster.length < minOccurrences) continue;

      const sortedDates = cluster
        .map((item) => item.date)
        .filter((date): date is string => Boolean(date))
        .sort();
      const dayGaps: number[] = [];
      for (let index = 1; index < sortedDates.length; index += 1) {
        const prev = new Date(`${sortedDates[index - 1]}T12:00:00.000Z`).getTime();
        const next = new Date(`${sortedDates[index]}T12:00:00.000Z`).getTime();
        dayGaps.push(Math.round((next - prev) / (1000 * 60 * 60 * 24)));
      }

      const representative = cluster[0];
      if (!representative) continue;

      const occurrenceBoost = Math.min(0.2, (cluster.length - minOccurrences) * 0.05);
      const confidence = Math.min(0.95, 0.72 + occurrenceBoost);

      candidates.push({
        merchant: representative.merchant,
        amount: representative.amount,
        currency: representative.currency,
        billingCycle: inferBillingCycle(dayGaps),
        nextRenewalDate: sortedDates.at(-1) ?? undefined,
        confidence,
        occurrenceCount: cluster.length,
      });
    }
  }

  return candidates.sort((a, b) => b.confidence - a.confidence || b.amount - a.amount);
}

export function detectRecurringFromStatementText(text: string): RecurringCandidate[] {
  return detectRecurringCandidates(parseStatementLines(text));
}
