import { cancelConfirmBodySchema } from '@cansy/validation';
import type { FastifyInstance } from 'fastify';
import { authenticate } from '../../middleware/authenticate.js';
import { CancellationService } from './cancellation.service.js';

export async function registerCancellationRoutes(app: FastifyInstance): Promise<void> {
  const service = new CancellationService();

  app.post(
    '/subscriptions/:id/cancel/open',
    { preHandler: authenticate },
    async (request) => {
      const { id } = request.params as { id: string };
      return service.open(request.user.sub, id);
    },
  );

  app.post(
    '/subscriptions/:id/cancel/confirm',
    { preHandler: authenticate },
    async (request) => {
      const { id } = request.params as { id: string };
      const body = cancelConfirmBodySchema.parse(request.body);
      return service.confirm(request.user.sub, id, body);
    },
  );
}
