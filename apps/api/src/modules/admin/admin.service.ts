import type {
  AdminAuditLogResponse,
  AdminDashboardOverview,
  AdminSessionInfo,
  AdminUserDetail,
  AdminUsersListResponse,
  UserRole,
  UserStatus,
} from '@cansy/shared-types';
import type { AdminAuditLogQuery, AdminUsersQuery } from '@cansy/validation';
import type { Prisma } from '@prisma/client';
import { AppError } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';

const DORMANT_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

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

    const [totalUsers, signupsToday, signupsLast7Days, dailyActiveUsers, dormantUsers, suspendedUsers] =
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
      ]);

    return {
      totalUsers,
      signupsToday,
      signupsLast7Days,
      dailyActiveUsers,
      dormantUsers,
      suspendedUsers,
    };
  }

  async listUsers(query: AdminUsersQuery): Promise<AdminUsersListResponse> {
    const where: Prisma.UserWhereInput = {};
    if (query.status) {
      where.status = query.status;
    } else {
      where.status = { not: 'deleted' };
    }
    if (query.search) {
      where.email = { contains: query.search.toLowerCase(), mode: 'insensitive' };
    }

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
