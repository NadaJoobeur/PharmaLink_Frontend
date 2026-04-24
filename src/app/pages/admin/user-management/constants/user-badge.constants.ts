import {
  AdminUserDisplayStatus,
  AdminUserRole,
  AdminUserStatus
} from '../../../../../core/admin/models/admin-user.types';

export interface AdminUserBadgeStyle {
  readonly bgClass: string;
  readonly textClass: string;
}

export const ADMIN_USER_ROLE_BADGE_STYLES: Readonly<Record<AdminUserRole, AdminUserBadgeStyle>> = {
  ADMIN: { bgClass: 'status-danger-bg', textClass: 'status-danger-text' },
  PATIENT: { bgClass: 'status-blue-bg', textClass: 'status-blue-text' },
  PHARMACIEN: { bgClass: 'status-teal-bg', textClass: 'status-teal-text' },
  ASSISTANT: { bgClass: 'status-warning-bg', textClass: 'status-warning-text' }
};

export const ADMIN_USER_STATUS_BADGE_STYLES: Readonly<Record<AdminUserStatus, AdminUserBadgeStyle>> = {
  ACTIF: { bgClass: 'status-success-bg', textClass: 'status-success-text' },
  INACTIF: { bgClass: 'status-blue-bg', textClass: 'status-blue-text' },
  SUSPENDED: { bgClass: 'status-danger-bg', textClass: 'status-danger-text' }
};

export const ADMIN_USER_DISPLAY_STATUS_BADGE_STYLES: Readonly<Record<AdminUserDisplayStatus, AdminUserBadgeStyle>> = {
  ACTIF: { bgClass: 'status-success-bg', textClass: 'status-success-text' },
  EN_ATTENTE_ACTIVATION: { bgClass: 'status-blue-bg', textClass: 'status-blue-text' },
  SUSPENDU: { bgClass: 'status-danger-bg', textClass: 'status-danger-text' }
};
