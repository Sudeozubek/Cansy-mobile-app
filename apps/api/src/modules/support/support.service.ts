import type {
  AdminSupportTicketDetail,
  AdminSupportTicketsListResponse,
  AdminSupportTicketSummary,
  SupportTicketCategory,
  SupportTicketCreated,
  SupportTicketSource,
  SupportTicketStatus,
} from '@cansy/shared-types';
import type {
  AdminSupportTicketsQuery,
  AdminUpdateSupportTicketBody,
  CreateSupportTicketBody,
} from '@cansy/validation';
import type { Prisma } from '@prisma/client';
import { AppError } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';

const TERMINAL_STATUSES: SupportTicketStatus[] = ['resolved', 'closed'];

function toSummary(
  ticket: {
    id: string;
    userId: string;
    subject: string;
    category: SupportTicketCategory;
    status: SupportTicketStatus;
    source: SupportTicketSource;
    createdAt: Date;
    updatedAt: Date;
    user: { email: string };
  },
): AdminSupportTicketSummary {
  return {
    id: ticket.id,
    userId: ticket.userId,
    userEmail: ticket.user.email,
    subject: ticket.subject,
    category: ticket.category,
    status: ticket.status,
    source: ticket.source,
    createdAt: ticket.createdAt.toISOString(),
    updatedAt: ticket.updatedAt.toISOString(),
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

export class SupportService {
  async createTicket(userId: string, body: CreateSupportTicketBody): Promise<SupportTicketCreated> {
    const ticket = await prisma.supportTicket.create({
      data: {
        userId,
        subject: body.subject,
        body: body.body,
        category: body.category,
        source: 'mobile',
      },
    });

    return {
      id: ticket.id,
      subject: ticket.subject,
      category: ticket.category as SupportTicketCategory,
      status: ticket.status as SupportTicketStatus,
      createdAt: ticket.createdAt.toISOString(),
    };
  }

  async listTicketsAdmin(query: AdminSupportTicketsQuery): Promise<AdminSupportTicketsListResponse> {
    const where: Prisma.SupportTicketWhereInput = {};
    if (query.status) {
      where.status = query.status;
    }

    const skip = (query.page - 1) * query.pageSize;
    const [total, rows] = await Promise.all([
      prisma.supportTicket.count({ where }),
      prisma.supportTicket.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.pageSize,
        include: { user: { select: { email: true } } },
      }),
    ]);

    return {
      items: rows.map(toSummary),
      total,
      page: query.page,
      pageSize: query.pageSize,
    };
  }

  async getTicketAdmin(ticketId: string): Promise<AdminSupportTicketDetail> {
    const ticket = await prisma.supportTicket.findUnique({
      where: { id: ticketId },
      include: { user: { select: { email: true } } },
    });

    if (!ticket) {
      throw new AppError('NOT_FOUND', 'Destek talebi bulunamadı.', 404);
    }

    return {
      ...toSummary(ticket),
      body: ticket.body,
      internalNote: ticket.internalNote,
      resolutionMessage: ticket.resolutionMessage,
      resolvedAt: ticket.resolvedAt?.toISOString() ?? null,
    };
  }

  async updateTicketAdmin(
    actorUserId: string,
    ticketId: string,
    body: AdminUpdateSupportTicketBody,
  ): Promise<AdminSupportTicketDetail> {
    const existing = await prisma.supportTicket.findUnique({ where: { id: ticketId } });
    if (!existing) {
      throw new AppError('NOT_FOUND', 'Destek talebi bulunamadı.', 404);
    }

    const nextStatus = body.status ?? (existing.status as SupportTicketStatus);
    const shouldSetResolvedAt =
      body.status !== undefined &&
      TERMINAL_STATUSES.includes(body.status) &&
      !TERMINAL_STATUSES.includes(existing.status as SupportTicketStatus);

    await prisma.supportTicket.update({
      where: { id: ticketId },
      data: {
        ...(body.status !== undefined ? { status: body.status } : {}),
        ...(body.internalNote !== undefined ? { internalNote: body.internalNote } : {}),
        ...(body.resolutionMessage !== undefined
          ? { resolutionMessage: body.resolutionMessage }
          : {}),
        ...(shouldSetResolvedAt ? { resolvedAt: new Date() } : {}),
      },
    });

    await writeAuditLog({
      actorUserId,
      action: 'support.ticket.update',
      targetType: 'support_ticket',
      targetId: ticketId,
      metadata: {
        status: body.status,
        hasInternalNote: body.internalNote !== undefined,
        hasResolutionMessage: body.resolutionMessage !== undefined,
      },
    });

    return this.getTicketAdmin(ticketId);
  }

  async countOpenTickets(): Promise<number> {
    return prisma.supportTicket.count({
      where: { status: { in: ['open', 'in_progress'] } },
    });
  }
}

let supportService: SupportService | null = null;

export function getSupportService(): SupportService {
  if (!supportService) {
    supportService = new SupportService();
  }
  return supportService;
}
