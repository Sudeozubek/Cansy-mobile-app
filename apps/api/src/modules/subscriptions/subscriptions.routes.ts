import {
  createSubscriptionBodySchema,
  updateSubscriptionBodySchema,
} from '@cansy/validation';
import type { FastifyInstance } from 'fastify';
import { authenticate } from '../../middleware/authenticate.js';
import { SubscriptionsService } from './subscriptions.service.js';

export async function registerSubscriptionRoutes(app: FastifyInstance): Promise<void> {
  const service = new SubscriptionsService();

  app.get('/subscriptions', { preHandler: authenticate }, async (request) => {
    return service.list(request.user.sub);
  });

  app.post('/subscriptions', { preHandler: authenticate }, async (request, reply) => {
    const body = createSubscriptionBodySchema.parse(request.body);
    const result = await service.create(request.user.sub, body);
    return reply.status(201).send(result);
  });

  app.get('/subscriptions/:id', { preHandler: authenticate }, async (request) => {
    const { id } = request.params as { id: string };
    return service.getById(request.user.sub, id);
  });

  app.patch('/subscriptions/:id', { preHandler: authenticate }, async (request) => {
    const { id } = request.params as { id: string };
    const body = updateSubscriptionBodySchema.parse(request.body);
    return service.update(request.user.sub, id, body);
  });

  app.delete('/subscriptions/:id', { preHandler: authenticate }, async (request, reply) => {
    const { id } = request.params as { id: string };
    await service.delete(request.user.sub, id);
    return reply.status(204).send();
  });
}
