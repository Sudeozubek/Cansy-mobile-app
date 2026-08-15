export const USER_ROLES = ['user', 'admin', 'support'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ['active', 'suspended', 'deleted'] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export const ENGAGEMENT_TIERS = ['new', 'inactive', 'dormant', 'low', 'medium', 'high'] as const;
export type EngagementTier = (typeof ENGAGEMENT_TIERS)[number];

export interface AdminDashboardOverview {
  totalUsers: number;
  signupsToday: number;
  signupsLast7Days: number;
  dailyActiveUsers: number;
  dormantUsers: number;
  suspendedUsers: number;
  openSupportTickets: number;
}

export interface AdminUserSummary {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  lastLoginAt: string | null;
  lastSeenAt: string | null;
  loginCount: number;
  daysInactive: number | null;
  subscriptionCount: number;
  engagementTier: EngagementTier;
}

export interface AdminUserDetail extends AdminUserSummary {
  preferredCurrency: string;
  timezone: string;
  onboardingCompletedAt: string | null;
  suspendedAt: string | null;
  deletedAt: string | null;
}

export interface AdminUsersListResponse {
  items: AdminUserSummary[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AdminAuditLogEntry {
  id: string;
  actorUserId: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface AdminAuditLogResponse {
  items: AdminAuditLogEntry[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AdminSessionInfo {
  userId: string;
  email: string;
  role: UserRole;
}

export interface AdminUserLoginEvent {
  id: string;
  occurredAt: string;
  success: boolean;
  failureReason: string | null;
  platform: string | null;
  appVersion: string | null;
}

export interface AdminUserSession {
  id: string;
  startedAt: string;
  endedAt: string | null;
  platform: string | null;
  appVersion: string | null;
  deviceModel: string | null;
  timezone: string | null;
  eventCount: number;
}

export interface AdminUserSubscription {
  id: string;
  name: string;
  amount: string;
  currency: string;
  billingCycle: string;
  status: string;
  nextRenewalDate: string;
  source: string;
}

export interface AdminPaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AdminSegmentsResponse {
  tiers: Record<EngagementTier, number>;
  segments: Array<{
    id: string;
    label: string;
    count: number;
  }>;
}

export interface AdminEngagementScreenStat {
  screen: string;
  views: number;
}

export interface AdminEngagementScreensResponse {
  items: AdminEngagementScreenStat[];
  periodDays: number;
}

export interface AdminRecomputeEngagementTiersResponse {
  updated: number;
}
