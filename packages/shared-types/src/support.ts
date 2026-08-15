export const SUPPORT_TICKET_STATUSES = ['open', 'in_progress', 'resolved', 'closed'] as const;
export type SupportTicketStatus = (typeof SUPPORT_TICKET_STATUSES)[number];

export const SUPPORT_TICKET_SOURCES = ['mobile', 'admin'] as const;
export type SupportTicketSource = (typeof SUPPORT_TICKET_SOURCES)[number];

export const SUPPORT_TICKET_CATEGORIES = ['general', 'bug', 'billing', 'import', 'other'] as const;
export type SupportTicketCategory = (typeof SUPPORT_TICKET_CATEGORIES)[number];

export interface SupportTicketCreated {
  id: string;
  subject: string;
  category: SupportTicketCategory;
  status: SupportTicketStatus;
  createdAt: string;
}

export interface AdminSupportTicketSummary {
  id: string;
  userId: string;
  userEmail: string;
  subject: string;
  category: SupportTicketCategory;
  status: SupportTicketStatus;
  source: SupportTicketSource;
  createdAt: string;
  updatedAt: string;
}

export interface AdminSupportTicketDetail extends AdminSupportTicketSummary {
  body: string;
  internalNote: string | null;
  resolutionMessage: string | null;
  resolvedAt: string | null;
}

export interface AdminSupportTicketsListResponse {
  items: AdminSupportTicketSummary[];
  total: number;
  page: number;
  pageSize: number;
}
