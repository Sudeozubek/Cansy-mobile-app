import { detectRecurringFromStatementText, normalizeMerchantKey } from '@cansy/domain';
import type { ImportExtractionResult } from '@cansy/validation';
import {
  extractSubscriptionsFromImage,
  extractSubscriptionsFromPdf,
  extractSubscriptionsFromText,
} from './ai-extractor.js';

type RawCandidate = ImportExtractionResult['candidates'][number];

function toRawCandidate(candidate: RawCandidate): RawCandidate {
  return {
    merchant: candidate.merchant.trim(),
    amount: candidate.amount,
    currency: candidate.currency ?? 'TRY',
    billingCycle: candidate.billingCycle ?? 'monthly',
    nextRenewalDate: candidate.nextRenewalDate,
    confidence: candidate.confidence,
  };
}

function dedupeCandidates(candidates: RawCandidate[]): RawCandidate[] {
  const seen = new Map<string, RawCandidate>();

  for (const candidate of candidates) {
    const key = `${normalizeMerchantKey(candidate.merchant)}:${candidate.amount ?? 0}`;
    const existing = seen.get(key);
    if (!existing || (candidate.confidence ?? 0) > (existing.confidence ?? 0)) {
      seen.set(key, candidate);
    }
  }

  return [...seen.values()].sort(
    (a, b) => (b.confidence ?? 0) - (a.confidence ?? 0),
  );
}

export async function extractCandidatesFromStatementText(
  text: string,
): Promise<RawCandidate[]> {
  const deterministic = detectRecurringFromStatementText(text).map((item) =>
    toRawCandidate({
      merchant: item.merchant,
      amount: item.amount,
      currency: item.currency,
      billingCycle: item.billingCycle,
      nextRenewalDate: item.nextRenewalDate,
      confidence: item.confidence,
    }),
  );

  const strongDeterministic = deterministic.filter((item) => (item.confidence ?? 0) >= 0.75);
  if (strongDeterministic.length > 0) {
    return dedupeCandidates(strongDeterministic);
  }

  try {
    const ai = await extractSubscriptionsFromText(text);
    return dedupeCandidates([...deterministic, ...ai.candidates]);
  } catch {
    if (deterministic.length > 0) {
      return dedupeCandidates(deterministic);
    }
    throw new Error('Belgeden abonelik çıkarılamadı.');
  }
}

export async function extractCandidatesFromImage(
  buffer: Buffer,
  mimeType: string,
): Promise<RawCandidate[]> {
  try {
    const ai = await extractSubscriptionsFromImage(buffer, mimeType);
    if (ai.candidates.length > 0) {
      return dedupeCandidates(ai.candidates);
    }
  } catch {
    // Fall through to empty result below.
  }

  throw new Error('Görüntüden abonelik çıkarılamadı.');
}

export async function extractCandidatesFromPdfBuffer(buffer: Buffer): Promise<RawCandidate[]> {
  try {
    const ai = await extractSubscriptionsFromPdf(buffer);
    if (ai.candidates.length > 0) {
      return dedupeCandidates(ai.candidates);
    }
  } catch {
    // Fall through.
  }

  throw new Error('PDF içinden abonelik çıkarılamadı.');
}
