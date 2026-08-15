import type { FastifyReply, FastifyRequest } from 'fastify';
import { prisma } from '../lib/prisma.js';
import { touchLastSeen } from '../lib/track-last-seen.js';

export async function authenticate(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  try {
    await request.jwtVerify();
  } catch {
    return reply.status(401).send({
      error: { code: 'UNAUTHORIZED', message: 'Oturum geçersiz veya süresi dolmuş.' },
    });
  }

  if (process.env.NODE_ENV === 'test') {
    void touchLastSeen(request.user.sub);
    return;
  }

  const account = await prisma.user.findUnique({
    where: { id: request.user.sub },
    select: { status: true },
  });

  if (!account || account.status === 'deleted') {
    return reply.status(401).send({
      error: { code: 'UNAUTHORIZED', message: 'Oturum geçersiz veya süresi dolmuş.' },
    });
  }

  if (account.status === 'suspended') {
    return reply.status(403).send({
      error: { code: 'FORBIDDEN', message: 'Hesabın askıya alındı.' },
    });
  }

  void touchLastSeen(request.user.sub);
}
