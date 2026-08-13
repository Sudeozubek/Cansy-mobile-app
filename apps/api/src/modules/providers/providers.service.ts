import type { CreateCatalogSuggestionBody, ListProvidersQuery } from '@cansy/validation';
import { AppError } from '../../lib/errors.js';
import { toPlanPublic, toProviderPublic } from '../../lib/mappers.js';
import { prisma } from '../../lib/prisma.js';

export class ProvidersService {
  async list(query: ListProvidersQuery) {
    const providers = await prisma.subscriptionProvider.findMany({
      where: {
        isActive: true,
        ...(query.category ? { category: query.category } : {}),
        ...(query.q
          ? {
              OR: [
                { name: { contains: query.q, mode: 'insensitive' } },
                { slug: { contains: query.q, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { name: 'asc' },
    });

    return providers.map(toProviderPublic);
  }

  async getById(id: string) {
    const provider = await prisma.subscriptionProvider.findFirst({
      where: { id, isActive: true },
      include: { plans: { orderBy: { defaultAmount: 'asc' } } },
    });

    if (!provider) {
      throw new AppError('NOT_FOUND', 'Sağlayıcı bulunamadı.', 404);
    }

    return {
      ...toProviderPublic(provider),
      plans: provider.plans.map(toPlanPublic),
    };
  }

  async listPlans(providerId: string) {
    const provider = await prisma.subscriptionProvider.findFirst({
      where: { id: providerId, isActive: true },
    });

    if (!provider) {
      throw new AppError('NOT_FOUND', 'Sağlayıcı bulunamadı.', 404);
    }

    const plans = await prisma.subscriptionPlan.findMany({
      where: { providerId },
      orderBy: { defaultAmount: 'asc' },
    });

    return plans.map(toPlanPublic);
  }

  async suggestCatalog(userId: string, input: CreateCatalogSuggestionBody) {
    const subscription = await prisma.subscription.findFirst({
      where: { id: input.subscriptionId, userId },
      include: { catalogSuggestion: true },
    });

    if (!subscription) {
      throw new AppError('NOT_FOUND', 'Abonelik bulunamadı.', 404);
    }

    if (subscription.providerId) {
      throw new AppError('CONFLICT', 'Katalogdaki abonelikler için öneri gerekmez.', 409);
    }

    if (subscription.catalogSuggestion) {
      throw new AppError('CONFLICT', 'Bu abonelik için zaten katalog önerisi gönderildi.', 409);
    }

    const suggestion = await prisma.providerCatalogSuggestion.create({
      data: {
        userId,
        subscriptionId: subscription.id,
        providerName: input.providerName,
        planName: input.planName ?? null,
        amount: input.amount,
        currency: input.currency,
        billingCycle: input.billingCycle,
        websiteUrl: input.websiteUrl?.trim() ? input.websiteUrl.trim() : null,
        notes: input.notes ?? null,
      },
    });

    return {
      id: suggestion.id,
      status: suggestion.status,
      providerName: suggestion.providerName,
      createdAt: suggestion.createdAt.toISOString(),
    };
  }
}
