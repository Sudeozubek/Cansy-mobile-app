import type { ListProvidersQuery } from '@cansy/validation';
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
}
