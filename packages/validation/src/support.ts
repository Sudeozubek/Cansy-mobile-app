import { z } from 'zod';
import {
  SUPPORT_TICKET_CATEGORIES,
  SUPPORT_TICKET_STATUSES,
} from '@cansy/shared-types';

export const createSupportTicketBodySchema = z.object({
  subject: z.string().trim().min(3, 'Konu en az 3 karakter olmalı.').max(120),
  body: z.string().trim().min(10, 'Mesaj en az 10 karakter olmalı.').max(4000),
  category: z.enum(SUPPORT_TICKET_CATEGORIES).optional().default('general'),
});

export type CreateSupportTicketBody = z.infer<typeof createSupportTicketBodySchema>;

export const adminSupportTicketsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
  status: z.enum(SUPPORT_TICKET_STATUSES).optional(),
});

export type AdminSupportTicketsQuery = z.infer<typeof adminSupportTicketsQuerySchema>;

export const adminUpdateSupportTicketBodySchema = z
  .object({
    status: z.enum(SUPPORT_TICKET_STATUSES).optional(),
    internalNote: z.string().trim().max(4000).optional(),
    resolutionMessage: z.string().trim().min(10).max(4000).optional(),
  })
  .refine(
    (value) =>
      value.status !== undefined ||
      value.internalNote !== undefined ||
      value.resolutionMessage !== undefined,
    { message: 'Güncellenecek en az bir alan gerekli.' },
  )
  .superRefine((value, ctx) => {
    if (value.status === 'resolved' || value.status === 'closed') {
      if (!value.resolutionMessage?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Çözüldü veya kapatıldı olarak işaretlerken kullanıcıya gidecek yanıt gerekli.',
          path: ['resolutionMessage'],
        });
      }
    }
  });

export type AdminUpdateSupportTicketBody = z.infer<typeof adminUpdateSupportTicketBodySchema>;
