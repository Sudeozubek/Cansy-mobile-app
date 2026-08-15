import type { FastifyInstance } from 'fastify';
import { adminAuditLogQuerySchema, adminSupportTicketsQuerySchema, adminUpdateSupportTicketBodySchema, adminUserActivityQuerySchema, adminUsersQuerySchema } from '@cansy/validation';
import { assertAdminActor, requireAdmin, requireAdminOnly } from '../../middleware/require-admin.js';
import { AdminService } from './admin.service.js';
import { getEngagementTierService } from '../engagement/engagement-tier.service.js';
import { getSupportService } from '../support/support.service.js';

export async function registerAdminRoutes(app: FastifyInstance): Promise<void> {
  const service = new AdminService();

  app.get('/admin/session', { preHandler: requireAdmin }, async (request) => {
    return service.getSession(assertAdminActor(request));
  });

  app.get('/admin/dashboard/overview', { preHandler: requireAdmin }, async () => {
    return service.getDashboardOverview();
  });

  app.get('/admin/users', { preHandler: requireAdmin }, async (request) => {
    const query = adminUsersQuerySchema.parse(request.query);
    return service.listUsers(query);
  });

  app.get('/admin/users/:id', { preHandler: requireAdmin }, async (request) => {
    const { id } = request.params as { id: string };
    return service.getUser(id);
  });

  app.get('/admin/users/:id/logins', { preHandler: requireAdmin }, async (request) => {
    const { id } = request.params as { id: string };
    const query = adminUserActivityQuerySchema.parse(request.query);
    return service.listUserLogins(id, query);
  });

  app.get('/admin/users/:id/sessions', { preHandler: requireAdmin }, async (request) => {
    const { id } = request.params as { id: string };
    const query = adminUserActivityQuerySchema.parse(request.query);
    return service.listUserSessions(id, query);
  });

  app.get('/admin/users/:id/subscriptions', { preHandler: requireAdmin }, async (request) => {
    const { id } = request.params as { id: string };
    return service.listUserSubscriptions(id);
  });

  app.post('/admin/users/:id/suspend', { preHandler: requireAdminOnly }, async (request) => {
    const { id } = request.params as { id: string };
    return service.suspendUser(assertAdminActor(request), id);
  });

  app.post('/admin/users/:id/unsuspend', { preHandler: requireAdminOnly }, async (request) => {
    const { id } = request.params as { id: string };
    return service.unsuspendUser(assertAdminActor(request), id);
  });

  app.post('/admin/users/:id/restore', { preHandler: requireAdminOnly }, async (request) => {
    const { id } = request.params as { id: string };
    return service.restoreUser(assertAdminActor(request), id);
  });

  app.post('/admin/users/:id/reset-onboarding', { preHandler: requireAdminOnly }, async (request) => {
    const { id } = request.params as { id: string };
    return service.resetOnboarding(assertAdminActor(request), id);
  });

  app.delete('/admin/users/:id', { preHandler: requireAdminOnly }, async (request, reply) => {
    const { id } = request.params as { id: string };
    await service.softDeleteUser(assertAdminActor(request), id);
    return reply.status(204).send();
  });

  app.get('/admin/audit-log', { preHandler: requireAdmin }, async (request) => {
    const query = adminAuditLogQuerySchema.parse(request.query);
    return service.listAuditLog(query);
  });

  app.get('/admin/segments', { preHandler: requireAdmin }, async () => {
    return service.getSegments();
  });

  app.get('/admin/engagement/screens', { preHandler: requireAdmin }, async () => {
    return service.getEngagementScreens();
  });

  app.post('/admin/jobs/recompute-engagement-tiers', { preHandler: requireAdminOnly }, async () => {
    const result = await getEngagementTierService().recomputeAll();
    return result;
  });

  app.get('/admin/support/tickets', { preHandler: requireAdmin }, async (request) => {
    const query = adminSupportTicketsQuerySchema.parse(request.query);
    return getSupportService().listTicketsAdmin(query);
  });

  app.get('/admin/support/tickets/:id', { preHandler: requireAdmin }, async (request) => {
    const { id } = request.params as { id: string };
    return getSupportService().getTicketAdmin(id);
  });

  app.patch('/admin/support/tickets/:id', { preHandler: requireAdmin }, async (request) => {
    const { id } = request.params as { id: string };
    const body = adminUpdateSupportTicketBodySchema.parse(request.body);
    return getSupportService().updateTicketAdmin(assertAdminActor(request), id, body);
  });
}
