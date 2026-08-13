import type { FastifyReply, FastifyRequest } from 'fastify';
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

  void touchLastSeen(request.user.sub);
}
