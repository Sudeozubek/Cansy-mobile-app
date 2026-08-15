import type { FastifyReply, FastifyRequest } from 'fastify';
import type { UserRole } from '@prisma/client';
import { AppError } from '../lib/errors.js';
import { prisma } from '../lib/prisma.js';
import { authenticate } from './authenticate.js';

const ADMIN_ROLES: UserRole[] = ['admin', 'support'];

export async function requireAdmin(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  await authenticate(request, reply);
  if (reply.sent) {
    return;
  }

  const account = await prisma.user.findUnique({
    where: { id: request.user.sub },
    select: { role: true, status: true },
  });

  if (!account || !ADMIN_ROLES.includes(account.role)) {
    reply.status(403).send({
      error: { code: 'FORBIDDEN', message: 'Bu işlem için yetkin yok.' },
    });
    return;
  }

  request.adminRole = account.role;
}

declare module 'fastify' {
  interface FastifyRequest {
    adminRole?: UserRole;
  }
}

export async function requireAdminOnly(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  await requireAdmin(request, reply);
  if (reply.sent) {
    return;
  }

  if (request.adminRole !== 'admin') {
    reply.status(403).send({
      error: { code: 'FORBIDDEN', message: 'Bu işlem yalnızca admin için.' },
    });
  }
}

export function assertAdminActor(request: FastifyRequest): string {
  if (!request.user?.sub) {
    throw new AppError('UNAUTHORIZED', 'Oturum geçersiz.', 401);
  }
  return request.user.sub;
}
