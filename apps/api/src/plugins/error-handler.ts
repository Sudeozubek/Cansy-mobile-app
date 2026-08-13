import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import { AppError, isAppError } from '../lib/errors.js';

export function errorHandler(
  error: FastifyError | Error,
  _request: FastifyRequest,
  reply: FastifyReply,
) {
  if (error instanceof ZodError) {
    const fieldErrors = error.flatten().fieldErrors as Record<string, string[]>;
    const firstMessage = Object.values(fieldErrors).flat().find(Boolean);

    return reply.status(400).send({
      error: {
        code: 'VALIDATION_ERROR',
        message: firstMessage ?? 'Geçersiz istek.',
        details: fieldErrors,
      },
    });
  }

  if (isAppError(error)) {
    return reply.status(error.statusCode).send({
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
    });
  }

  if ('statusCode' in error && error.statusCode === 401) {
    return reply.status(401).send({
      error: { code: 'UNAUTHORIZED', message: 'Oturum geçersiz veya süresi dolmuş.' },
    });
  }

  reply.log.error({ err: error }, 'Unhandled error');
  return reply.status(500).send({
    error: { code: 'INTERNAL_ERROR', message: 'Beklenmeyen bir hata oluştu.' },
  });
}
