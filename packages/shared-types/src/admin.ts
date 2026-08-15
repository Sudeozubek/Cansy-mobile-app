export const USER_ROLES = ['user', 'admin', 'support'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ['active', 'suspended', 'deleted'] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export interface AdminDashboardOverview {
  totalUsers: number;
  signupsToday: number;
  signupsLast7Days: number;
  dailyActiveUsers: number;
  dormantUsers: number;
  suspendedUsers: number;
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
