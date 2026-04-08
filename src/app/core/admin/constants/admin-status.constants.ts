import { BadgeStyle } from '../models/admin-ui.model';
import { PharmacyStatus } from '../models/pharmacy.model';
import { UserRole } from '../models/user.model';

export const PHARMACY_STATUS_LABELS: Record<PharmacyStatus, string> = {
  EN_ATTENTE: 'En attente',
  VALIDEE: 'Approuvee',
  REFUSEE: 'Rejetee'
};

export const PHARMACY_STATUS_STYLES: Record<PharmacyStatus, BadgeStyle> = {
  EN_ATTENTE: { bgClass: 'status-warning-bg', textClass: 'status-warning-text' },
  VALIDEE: { bgClass: 'status-success-bg', textClass: 'status-success-text' },
  REFUSEE: { bgClass: 'status-danger-bg', textClass: 'status-danger-text' }
};

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  patient: 'Patient',
  pharmacien: 'Pharmacien',
  assistant: 'Assistant',
  admin: 'Admin'
};

export const USER_ROLE_STYLES: Record<UserRole, BadgeStyle> = {
  pharmacien: { bgClass: 'status-teal-bg', textClass: 'status-teal-text' },
  patient: { bgClass: 'status-blue-bg', textClass: 'status-blue-text' },
  assistant: { bgClass: 'status-warning-bg', textClass: 'status-warning-text' },
  admin: { bgClass: 'status-danger-bg', textClass: 'status-danger-text' }
};
