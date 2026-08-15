import { createSupportTicketBodySchema } from '@cansy/validation';
import type { FastifyInstance } from 'fastify';
import { authenticate } from '../../middleware/authenticate.js';
import { getSupportService } from './support.service.js';

export async function registerSupportRoutes(app: FastifyInstance): Promise<void> {
  const service = getSupportService();

  app.post('/support/tickets', { preHandler: authenticate }, async (request) => {
    const body = createSupportTicketBodySchema.parse(request.body);
    return service.createTicket(request.user.sub, body);
  });
}
