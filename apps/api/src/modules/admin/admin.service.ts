import type {
  AdminAuditLogResponse,
  AdminDashboardOverview,
  AdminEngagementScreensResponse,
  AdminPaginatedResponse,
  AdminSegmentsResponse,
  AdminSessionInfo,
  AdminUserDetail,
  AdminUserLoginEvent,
  AdminUserSession,
  AdminUserSubscription,
  AdminUsersListResponse,
  EngagementTier,
  UserRole,
  UserStatus,
} from '@cansy/shared-types';
import { ENGAGEMENT_TIERS } from '@cansy/shared-types';
import type { AdminAuditLogQuery, AdminUserActivityQuery, AdminUsersQuery } from '@cansy/validation';
import type { Prisma } from '@prisma/client';
import { AppError } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';
import { buildAdminUsersWhere, DORMANT_DAYS, startOfUtcDay } from './admin-users-filters.js';
import { getSupportService } from '../support/support.service.js';

const DAY_MS = 24 * 60 * 60 * 1000;

function daysInactive(lastSeenAt: Date | null, createdAt: Date): number | null {
  const reference = lastSeenAt ?? createdAt;
  return Math.floor((Date.now() - reference.getTime()) / DAY_MS);
}

function toAdminUserSummary(
  user: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    role: UserRole;
    status: UserStatus;
    createdAt: Date;
    lastLoginAt: Date | null;
    lastSeenAt: Date | null;
    loginCount: number;
    engagementTier: EngagementTier;
    _count: { subscriptions: number };
  },
) {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt.toISOString(),
    lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
    lastSeenAt: user.lastSeenAt?.toISOString() ?? null,
    loginCount: user.loginCount,
    daysInactive: daysInactive(user.lastSeenAt, user.createdAt),
    subscriptionCount: user._count.subscriptions,
    engagementTier: user.engagementTier,
  };
}

async function writeAuditLog(params: {
  actorUserId: string;
  action: string;
  targetType: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  await prisma.adminAuditLog.create({
    data: {
      actorUserId: params.actorUserId,
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId ?? null,
      metadata: (params.metadata ?? undefined) as Prisma.InputJsonValue | undefined,
    },
  });
}

export class AdminService {
  async getSession(actorUserId: string): Promise<AdminSessionInfo> {
    const user = await prisma.user.findUnique({
      where: { id: actorUserId },
      select: { id: true, email: true, role: true },
    });
    if (!user) {
      throw new AppError('NOT_FOUND', 'Kullanıcı bulunamadı.', 404);
    }
    return {
      userId: user.id,
      email: user.email,
      role: user.role as UserRole,
    };
  }

  async getDashboardOverview(): Promise<AdminDashboardOverview> {
    const now = new Date();
    const todayStart = startOfUtcDay(now);
    const sevenDaysAgo = new Date(now.getTime() - 7 * DAY_MS);
    const oneDayAgo = new Date(now.getTime() - DAY_MS);
    const dormantCutoff = new Date(now.getTime() - DORMANT_DAYS * DAY_MS);

    const [totalUsers, signupsToday, signupsLast7Days, dailyActiveUsers, dormantUsers, suspendedUsers, openSupportTickets] =
      await Promise.all([
        prisma.user.count({ where: { status: { not: 'deleted' } } }),
        prisma.user.count({ where: { createdAt: { gte: todayStart }, status: { not: 'deleted' } } }),
        prisma.user.count({ where: { createdAt: { gte: sevenDaysAgo }, status: { not: 'deleted' } } }),
        prisma.user.count({
          where: {
            status: 'active',
            lastSeenAt: { gte: oneDayAgo },
          },
        }),
        prisma.user.count({
          where: {
            status: 'active',
            OR: [{ lastSeenAt: { lt: dormantCutoff } }, { lastSeenAt: null, createdAt: { lt: dormantCutoff } }],
          },
        }),
        prisma.user.count({ where: { status: 'suspended' } }),
        getSupportService().countOpenTickets(),
      ]);

    return {
      totalUsers,
      signupsToday,
      signupsLast7Days,
      dailyActiveUsers,
      dormantUsers,
      suspendedUsers,
      openSupportTickets,
    };
  }

  async listUsers(query: AdminUsersQuery): Promise<AdminUsersListResponse> {
    const where = buildAdminUsersWhere(query);

    const skip = (query.page - 1) * query.pageSize;
    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.pageSize,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          status: true,
          createdAt: true,
          lastLoginAt: true,
          lastSeenAt: true,
          loginCount: true,
          engagementTier: true,
          _count: { select: { subscriptions: true } },
        },
      }),
    ]);

    return {
      items: users.map(toAdminUserSummary),
      total,
      page: query.page,
      pageSize: query.pageSize,
    };
  }

  async getUser(userId: string): Promise<AdminUserDetail> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        createdAt: true,
        lastLoginAt: true,
        lastSeenAt: true,
        loginCount: true,
        engagementTier: true,
        preferredCurrency: true,
        timezone: true,
        onboardingCompletedAt: true,
        suspendedAt: true,
        deletedAt: true,
        _count: { select: { subscriptions: true } },
      },
    });

    if (!user) {
      throw new AppError('NOT_FOUND', 'Kullanıcı bulunamadı.', 404);
    }

    return {
      ...toAdminUserSummary(user),
      preferredCurrency: user.preferredCurrency,
      timezone: user.timezone,
      onboardingCompletedAt: user.onboardingCompletedAt?.toISOString() ?? null,
      suspendedAt: user.suspendedAt?.toISOString() ?? null,
      deletedAt: user.deletedAt?.toISOString() ?? null,
    };
  }

  async suspendUser(actorUserId: string, userId: string): Promise<AdminUserDetail> {
    const user = await this.getUser(userId);
    if (user.status === 'suspended') {
      return user;
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: {
          status: 'suspended',
          suspendedAt: new Date(),
        },
      }),
      prisma.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);

    await writeAuditLog({
      actorUserId,
      action: 'user.suspend',
      targetType: 'user',
      targetId: userId,
    });

    return this.getUser(userId);
  }

  async unsuspendUser(actorUserId: string, userId: string): Promise<AdminUserDetail> {
    await prisma.user.update({
      where: { id: userId },
      data: {
        status: 'active',
        suspendedAt: null,
      },
    });

    await writeAuditLog({
      actorUserId,
      action: 'user.unsuspend',
      targetType: 'user',
      targetId: userId,
    });

    return this.getUser(userId);
  }

  async restoreUser(actorUserId: string, userId: string): Promise<AdminUserDetail> {
    await prisma.user.update({
      where: { id: userId },
      data: {
        status: 'active',
        deletedAt: null,
        suspendedAt: null,
      },
    });

    await writeAuditLog({
      actorUserId,
      action: 'user.restore',
      targetType: 'user',
      targetId: userId,
    });

    return this.getUser(userId);
  }

  async resetOnboarding(actorUserId: string, userId: string): Promise<AdminUserDetail> {
    await prisma.user.update({
      where: { id: userId },
      data: { onboardingCompletedAt: null },
    });

    await writeAuditLog({
      actorUserId,
      action: 'user.reset_onboarding',
      targetType: 'user',
      targetId: userId,
    });

    return this.getUser(userId);
  }

  async softDeleteUser(actorUserId: string, userId: string): Promise<void> {
    const now = new Date();
    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: {
          status: 'deleted',
          deletedAt: now,
          suspendedAt: null,
        },
      }),
      prisma.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: now },
      }),
    ]);

    await writeAuditLog({
      actorUserId,
      action: 'user.soft_delete',
      targetType: 'user',
      targetId: userId,
    });
  }

  async listUserLogins(
    userId: string,
    query: AdminUserActivityQuery,
  ): Promise<AdminPaginatedResponse<AdminUserLoginEvent>> {
    await this.assertUserExists(userId);

    const skip = (query.page - 1) * query.pageSize;
    const [total, rows] = await Promise.all([
      prisma.userLoginEvent.count({ where: { userId } }),
      prisma.userLoginEvent.findMany({
        where: { userId },
        orderBy: { occurredAt: 'desc' },
        skip,
        take: query.pageSize,
      }),
    ]);

    return {
      items: rows.map((row) => ({
        id: row.id,
        occurredAt: row.occurredAt.toISOString(),
        success: row.success,
        failureReason: row.failureReason,
        platform: row.platform,
        appVersion: row.appVersion,
      })),
      total,
      page: query.page,
      pageSize: query.pageSize,
    };
  }

  async listUserSessions(
    userId: string,
    query: AdminUserActivityQuery,
  ): Promise<AdminPaginatedResponse<AdminUserSession>> {
    await this.assertUserExists(userId);

    const skip = (query.page - 1) * query.pageSize;
    const [total, rows] = await Promise.all([
      prisma.userSession.count({ where: { userId } }),
      prisma.userSession.findMany({
        where: { userId },
        orderBy: { startedAt: 'desc' },
        skip,
        take: query.pageSize,
        include: { _count: { select: { events: true } } },
      }),
    ]);

    return {
      items: rows.map((row) => ({
        id: row.id,
        startedAt: row.startedAt.toISOString(),
        endedAt: row.endedAt?.toISOString() ?? null,
        platform: row.platform,
        appVersion: row.appVersion,
        deviceModel: row.deviceModel,
        timezone: row.timezone,
        eventCount: row._count.events,
      })),
      total,
      page: query.page,
      pageSize: query.pageSize,
    };
  }

  async listUserSubscriptions(userId: string): Promise<AdminUserSubscription[]> {
    await this.assertUserExists(userId);

    const rows = await prisma.subscription.findMany({
      where: { userId },
      orderBy: { nextRenewalDate: 'asc' },
      include: {
        provider: { select: { name: true } },
      },
    });

    return rows.map((row) => ({
      id: row.id,
      name: row.customName ?? row.provider?.name ?? 'Abonelik',
      amount: row.amount.toString(),
      currency: row.currency,
      billingCycle: row.billingCycle,
      status: row.status,
      nextRenewalDate: row.nextRenewalDate.toISOString(),
      source: row.source,
    }));
  }

  private async assertUserExists(userId: string): Promise<void> {
    const exists = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (!exists) {
      throw new AppError('NOT_FOUND', 'Kullanıcı bulunamadı.', 404);
    }
  }

  async getSegments(): Promise<AdminSegmentsResponse> {
    const activeUsers = { status: { not: 'deleted' as const } };

    const [tierGroups, dormantWithSubscription, inactiveUsers, highWithSubscription] =
      await Promise.all([
        prisma.user.groupBy({
          by: ['engagementTier'],
          where: activeUsers,
          _count: { id: true },
        }),
        prisma.user.count({
          where: {
            ...activeUsers,
            engagementTier: 'dormant',
            subscriptions: { some: { status: 'active' } },
          },
        }),
        prisma.user.count({
          where: { ...activeUsers, engagementTier: 'inactive' },
        }),
        prisma.user.count({
          where: {
            ...activeUsers,
            engagementTier: 'high',
            subscriptions: { some: { status: 'active' } },
          },
        }),
      ]);

    const tiers = Object.fromEntries(
      ENGAGEMENT_TIERS.map((tier) => [tier, 0]),
    ) as Record<EngagementTier, number>;

    for (const row of tierGroups) {
      tiers[row.engagementTier as EngagementTier] = row._count.id;
    }

    return {
      tiers,
      segments: [
        { id: 'never_returned', label: 'Geri dönmedi', count: inactiveUsers },
        {
          id: 'dormant_with_subscription',
          label: 'Uykuda + aktif abonelik',
          count: dormantWithSubscription,
        },
        {
          id: 'high_with_subscription',
          label: 'Yüksek etkileşim + abonelik',
          count: highWithSubscription,
        },
      ],
    };
  }

  async getEngagementScreens(periodDays = 30): Promise<AdminEngagementScreensResponse> {
    const since = new Date(Date.now() - periodDays * DAY_MS);
    const rows = await prisma.analyticsEvent.groupBy({
      by: ['screen'],
      where: {
        event: 'screen_view',
        screen: { not: null },
        occurredAt: { gte: since },
      },
      _count: { id: true },
    });

    const items = rows
      .filter((row): row is typeof row & { screen: string } => row.screen !== null)
      .map((row) => ({
        screen: row.screen,
        views: row._count.id,
      }))
      .sort((left, right) => right.views - left.views)
      .slice(0, 20);

    return { items, periodDays };
  }

  async listAuditLog(query: AdminAuditLogQuery): Promise<AdminAuditLogResponse> {
    const skip = (query.page - 1) * query.pageSize;
    const [total, rows] = await Promise.all([
      prisma.adminAuditLog.count(),
      prisma.adminAuditLog.findMany({
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.pageSize,
        include: {
          actor: { select: { email: true } },
        },
      }),
    ]);

    return {
      items: rows.map((row) => ({
        id: row.id,
        actorUserId: row.actorUserId,
        actorEmail: row.actor.email,
        action: row.action,
        targetType: row.targetType,
        targetId: row.targetId,
        metadata: (row.metadata as Record<string, unknown> | null) ?? null,
        createdAt: row.createdAt.toISOString(),
      })),
      total,
      page: query.page,
      pageSize: query.pageSize,
    };
  }
}
