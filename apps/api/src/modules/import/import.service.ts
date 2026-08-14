import type { ImportCandidatePublic, ImportJobPublic } from '@cansy/shared-types';
import type { ConfirmImportBody } from '@cansy/validation';
import type { BillingCycle, ImportJob, ImportJobType, Prisma } from '@prisma/client';
import { AppError } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';
import { SubscriptionsService } from '../subscriptions/subscriptions.service.js';
import {
  extractCandidatesFromImage,
  extractCandidatesFromPdfBuffer,
  extractCandidatesFromStatementText,
} from './extraction-pipeline.js';
import { extractTextFromPdf } from './pdf-parser.js';

function defaultRenewalDate(): Date {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + 30);
  date.setUTCHours(12, 0, 0, 0);
  return date;
}

function parseOptionalDate(value: string | undefined): Date {
  if (!value) return defaultRenewalDate();
  return new Date(`${value}T12:00:00.000Z`);
}

async function matchProvider(merchant: string) {
  const trimmed = merchant.trim();
  const slug = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  return prisma.subscriptionProvider.findFirst({
    where: {
      isActive: true,
      OR: [
        { slug },
        { name: { equals: trimmed, mode: 'insensitive' } },
        { name: { contains: trimmed, mode: 'insensitive' } },
      ],
    },
  });
}

function toCandidatePublic(
  candidate: Prisma.ImportCandidateGetPayload<object>,
  providerName: string | null,
): ImportCandidatePublic {
  return {
    id: candidate.id,
    merchant: candidate.merchant,
    normalizedProviderId: candidate.normalizedProviderId,
    providerName,
    amount: candidate.amount ? Number(candidate.amount) : null,
    currency: candidate.currency,
    billingCycle: candidate.billingCycle,
    nextRenewalDate: candidate.nextRenewalDate?.toISOString().slice(0, 10) ?? null,
    confidence: candidate.confidence,
    selected: candidate.selected,
  };
}

async function toJobPublic(job: ImportJob): Promise<ImportJobPublic> {
  const candidates = await prisma.importCandidate.findMany({
    where: { importJobId: job.id },
    orderBy: { createdAt: 'asc' },
  });

  const providerIds = candidates
    .map((c) => c.normalizedProviderId)
    .filter((id): id is string => Boolean(id));

  const providers =
    providerIds.length > 0
      ? await prisma.subscriptionProvider.findMany({ where: { id: { in: providerIds } } })
      : [];

  const providerMap = new Map(providers.map((p) => [p.id, p.name]));

  return {
    id: job.id,
    type: job.type,
    status: job.status,
    extractedCount: job.extractedCount,
    candidateCount: job.candidateCount,
    errorMessage: job.errorMessage,
    createdAt: job.createdAt.toISOString(),
    candidates: candidates.map((c) =>
      toCandidatePublic(c, c.normalizedProviderId ? providerMap.get(c.normalizedProviderId) ?? null : null),
    ),
  };
}

export class ImportService {
  async processPdf(userId: string, buffer: Buffer): Promise<ImportJobPublic> {
    const job = await prisma.importJob.create({
      data: { userId, type: 'pdf', status: 'processing' },
    });

    try {
      const text = await extractTextFromPdf(buffer);
      const candidates =
        text && text.trim().length >= 40
          ? await extractCandidatesFromStatementText(text)
          : await extractCandidatesFromPdfBuffer(buffer);
      return this.persistCandidates(job.id, 'pdf', candidates);
    } catch (error) {
      await prisma.importJob.update({
        where: { id: job.id },
        data: {
          status: 'failed',
          errorMessage: error instanceof Error ? error.message : 'PDF işlenemedi.',
        },
      });
      throw new AppError(
        'INTERNAL_ERROR',
        error instanceof Error ? error.message : 'PDF işlenemedi.',
        422,
      );
    }
  }

  async processImage(userId: string, buffer: Buffer, mimeType: string): Promise<ImportJobPublic> {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'];
    if (!allowed.includes(mimeType)) {
      throw new AppError('VALIDATION_ERROR', 'Desteklenmeyen görüntü formatı.', 400);
    }

    const job = await prisma.importJob.create({
      data: { userId, type: 'image', status: 'processing' },
    });

    try {
      const candidates = await extractCandidatesFromImage(buffer, mimeType);
      return this.persistCandidates(job.id, 'image', candidates);
    } catch (error) {
      await prisma.importJob.update({
        where: { id: job.id },
        data: {
          status: 'failed',
          errorMessage: error instanceof Error ? error.message : 'Görüntü işlenemedi.',
        },
      });
      throw new AppError(
        'INTERNAL_ERROR',
        error instanceof Error ? error.message : 'Görüntü işlenemedi.',
        422,
      );
    }
  }

  async getJob(userId: string, jobId: string): Promise<ImportJobPublic> {
    const job = await prisma.importJob.findFirst({ where: { id: jobId, userId } });
    if (!job) {
      throw new AppError('NOT_FOUND', 'İçe aktarma bulunamadı.', 404);
    }
    return toJobPublic(job);
  }

  async confirm(userId: string, jobId: string, body: ConfirmImportBody) {
    const job = await prisma.importJob.findFirst({ where: { id: jobId, userId } });
    if (!job) {
      throw new AppError('NOT_FOUND', 'İçe aktarma bulunamadı.', 404);
    }
    if (job.status !== 'completed') {
      throw new AppError('CONFLICT', 'Bu içe aktarma onaylanamaz.', 409);
    }

    const selectionIds = body.selections.map((selection) => selection.candidateId);
    const overrideById = new Map(
      body.selections.map((selection) => [selection.candidateId, selection]),
    );

    const candidates = await prisma.importCandidate.findMany({
      where: { importJobId: jobId, id: { in: selectionIds } },
    });

    if (candidates.length !== selectionIds.length) {
      throw new AppError('VALIDATION_ERROR', 'Seçilen adaylardan biri bulunamadı.', 400);
    }

    const subscriptionsService = new SubscriptionsService();
    const created: Array<{ id: string; providerName: string }> = [];

    for (const candidate of candidates) {
      const override = overrideById.get(candidate.id);
      const provider = candidate.normalizedProviderId
        ? await prisma.subscriptionProvider.findUnique({ where: { id: candidate.normalizedProviderId } })
        : await matchProvider(candidate.merchant);

      const amount = override?.amount ?? (candidate.amount ? Number(candidate.amount) : 99);
      const currency = override?.currency ?? candidate.currency ?? 'TRY';
      const billingCycle = (override?.billingCycle ?? candidate.billingCycle ?? 'monthly') as BillingCycle;
      const nextRenewalDate = parseOptionalDate(
        override?.nextRenewalDate ?? candidate.nextRenewalDate?.toISOString().slice(0, 10),
      );
      const startDate = new Date();
      startDate.setUTCHours(12, 0, 0, 0);

      const subscription = await subscriptionsService.create(userId, {
        providerId: provider?.id,
        customName: provider ? undefined : candidate.merchant,
        amount,
        currency,
        billingCycle,
        startDate: startDate.toISOString().slice(0, 10),
        nextRenewalDate: nextRenewalDate.toISOString().slice(0, 10),
        notes: 'Belgeden içe aktarıldı — lütfen kontrol et.',
        source: job.type === 'pdf' ? 'pdf' : 'image',
      });

      created.push({
        id: subscription.id,
        providerName: subscription.providerName,
      });
    }

    await prisma.importCandidate.updateMany({
      where: { id: { in: candidates.map((c) => c.id) } },
      data: { selected: true },
    });

    return { createdCount: created.length, subscriptions: created };
  }

  private async persistCandidates(
    jobId: string,
    type: ImportJobType,
    rawCandidates: Array<{
      merchant: string;
      amount?: number;
      currency?: string;
      billingCycle?: BillingCycle;
      nextRenewalDate?: string;
      confidence?: number;
    }>,
  ): Promise<ImportJobPublic> {
    const persisted = [];

    for (const raw of rawCandidates) {
      const provider = await matchProvider(raw.merchant);
      const candidate = await prisma.importCandidate.create({
        data: {
          importJobId: jobId,
          merchant: raw.merchant,
          normalizedProviderId: provider?.id ?? null,
          amount: raw.amount ?? null,
          currency: raw.currency ?? 'TRY',
          billingCycle: raw.billingCycle ?? 'monthly',
          nextRenewalDate: raw.nextRenewalDate
            ? parseOptionalDate(raw.nextRenewalDate)
            : null,
          confidence: raw.confidence ?? null,
          rawData: raw,
        },
      });
      persisted.push(candidate);
    }

    const job = await prisma.importJob.update({
      where: { id: jobId },
      data: {
        status: 'completed',
        extractedCount: rawCandidates.length,
        candidateCount: persisted.length,
        fileUrl: null,
      },
    });

    return toJobPublic(job);
  }
}
