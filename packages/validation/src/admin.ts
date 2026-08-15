import { z } from 'zod';
import { ENGAGEMENT_TIERS } from '@cansy/shared-types';

export const ADMIN_USER_LAST_LOGIN_FILTERS = [
  'today',
  '7d',
  '30d',
  'never',
  'over_30d',
] as const;

export const adminUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
  search: z.string().trim().max(120).optional(),
  status: z.enum(['active', 'suspended', 'deleted']).optional(),
  lastLogin: z.enum(ADMIN_USER_LAST_LOGIN_FILTERS).optional(),
  engagementTier: z.enum(ENGAGEMENT_TIERS).optional(),
  hasSubscription: z
    .enum(['true', 'false'])
    .optional()
    .transform((value) => (value === undefined ? undefined : value === 'true')),
});

export type AdminUsersQuery = z.infer<typeof adminUsersQuerySchema>;

export const adminAuditLogQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(50),
});

export type AdminAuditLogQuery = z.infer<typeof adminAuditLogQuerySchema>;

export const adminUserActivityQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
});

export type AdminUserActivityQuery = z.infer<typeof adminUserActivityQuerySchema>;
