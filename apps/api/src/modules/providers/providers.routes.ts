import { createCatalogSuggestionBodySchema, listProvidersQuerySchema } from '@cansy/validation';
import type { FastifyInstance } from 'fastify';
import { authenticate } from '../../middleware/authenticate.js';
import { ProvidersService } from './providers.service.js';

export async function registerProviderRoutes(app: FastifyInstance): Promise<void> {
  const service = new ProvidersService();

  app.get('/providers', { preHandler: authenticate }, async (request) => {
    const query = listProvidersQuerySchema.parse(request.query);
    return service.list(query);
  });

  app.get('/providers/:id', { preHandler: authenticate }, async (request) => {
    const { id } = request.params as { id: string };
    return service.getById(id);
  });

  app.get('/providers/:id/plans', { preHandler: authenticate }, async (request) => {
    const { id } = request.params as { id: string };
    return service.listPlans(id);
  });

  app.post('/providers/suggestions', { preHandler: authenticate }, async (request) => {
    const body = createCatalogSuggestionBodySchema.parse(request.body);
    return service.suggestCatalog(request.user.sub, body);
  });
}
