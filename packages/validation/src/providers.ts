import { PROVIDER_CATEGORIES } from '@cansy/shared-types';
import { z } from 'zod';

export const listProvidersQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.enum(PROVIDER_CATEGORIES).optional(),
});

export type ListProvidersQuery = z.infer<typeof listProvidersQuerySchema>;
