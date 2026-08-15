import { computeEngagementTier } from '../../lib/engagement-tier.js';
import { prisma } from '../../lib/prisma.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const BATCH_SIZE = 100;

export class EngagementTierService {
  async recomputeAll(now = new Date()): Promise<{ updated: number }> {
    const thirtyDaysAgo = new Date(now.getTime() - 30 * DAY_MS);

    const [users, sessionCounts] = await Promise.all([
      prisma.user.findMany({
        where: { status: { not: 'deleted' } },
        select: {
          id: true,
          createdAt: true,
          lastSeenAt: true,
          loginCount: true,
          engagementTier: true,
        },
      }),
      prisma.userSession.groupBy({
        by: ['userId'],
        where: { startedAt: { gte: thirtyDaysAgo } },
        _count: { id: true },
      }),
    ]);

    const sessionsByUser = new Map(
      sessionCounts.map((row) => [row.userId, row._count.id]),
    );

    let updated = 0;

    for (let index = 0; index < users.length; index += BATCH_SIZE) {
      const batch = users.slice(index, index + BATCH_SIZE);
      const updates = batch
        .map((user) => {
          const nextTier = computeEngagementTier({
            createdAt: user.createdAt,
            lastSeenAt: user.lastSeenAt,
            loginCount: user.loginCount,
            sessionsLast30Days: sessionsByUser.get(user.id) ?? 0,
          }, now);

          if (nextTier === user.engagementTier) {
            return null;
          }

          return prisma.user.update({
            where: { id: user.id },
            data: {
              engagementTier: nextTier,
              engagementTierAt: now,
            },
          });
        })
        .filter((promise): promise is ReturnType<typeof prisma.user.update> => promise !== null);

      if (updates.length > 0) {
        await prisma.$transaction(updates);
        updated += updates.length;
      }
    }

    return { updated };
  }
}

let engagementTierService: EngagementTierService | null = null;

export function getEngagementTierService(): EngagementTierService {
  if (!engagementTierService) {
    engagementTierService = new EngagementTierService();
  }
  return engagementTierService;
}
