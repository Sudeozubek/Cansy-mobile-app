import {
  deleteMeBodySchema,
  loginBodySchema,
  refreshBodySchema,
  registerBodySchema,
  updateMeBodySchema,
} from '@cansy/validation';
import type { FastifyInstance } from 'fastify';
import { authenticate } from '../../middleware/authenticate.js';
import { AuthService } from './auth.service.js';

export async function registerAuthRoutes(
  app: FastifyInstance,
  refreshExpiresIn: string,
): Promise<void> {
  const authService = new AuthService(app, refreshExpiresIn);

  app.post('/auth/register', async (request, reply) => {
    const body = registerBodySchema.parse(request.body);
    const result = await authService.register(body);
    return reply.status(201).send(result);
  });

  app.post('/auth/login', async (request, reply) => {
    const body = loginBodySchema.parse(request.body);
    const result = await authService.login(body);
    return reply.send(result);
  });

  app.post('/auth/refresh', async (request, reply) => {
    const body = refreshBodySchema.parse(request.body);
    const result = await authService.refresh(body);
    return reply.send(result);
  });

  app.post('/auth/logout', { preHandler: authenticate }, async (request, reply) => {
    const refreshToken =
      typeof request.body === 'object' &&
      request.body !== null &&
      'refreshToken' in request.body &&
      typeof request.body.refreshToken === 'string'
        ? request.body.refreshToken
        : undefined;

    await authService.logout(refreshToken);
    return reply.status(204).send();
  });

  app.get('/me', { preHandler: authenticate }, async (request) => {
    return authService.getMe(request.user.sub);
  });

  app.patch('/me', { preHandler: authenticate }, async (request) => {
    const body = updateMeBodySchema.parse(request.body);
    return authService.updateMe(request.user.sub, body);
  });

  app.delete('/me', { preHandler: authenticate }, async (request, reply) => {
    const body = deleteMeBodySchema.parse(request.body);
    await authService.deleteMe(request.user.sub, body.password);
    return reply.status(204).send();
  });
}
