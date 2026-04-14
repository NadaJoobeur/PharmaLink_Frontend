import { BadgeStyle } from '../models/admin-ui.model';
import { PharmacyStatus } from '../models/pharmacy.model';
import { UserRole } from '../models/user.model';

// Ce fichier regroupe les libellés et styles réutilisés par l'UI admin.
// Il permet de garder un affichage cohérent des statuts et des rôles.
export const PHARMACY_STATUS_LABELS: Record<PharmacyStatus, string> = {
  EN_ATTENTE: 'En attente',
  APPROUVEE: 'Approuvée',
  ACTIVE: 'Active',
  REFUSEE: 'Rejetée',
  SUSPENDUE: 'Suspendue'
};

export const PHARMACY_STATUS_STYLES: Record<PharmacyStatus, BadgeStyle> = {
  EN_ATTENTE: { bgClass: 'status-warning-bg', textClass: 'status-warning-text' },
  APPROUVEE: { bgClass: 'status-teal-bg', textClass: 'status-teal-text' },
  ACTIVE: { bgClass: 'status-success-bg', textClass: 'status-success-text' },
  REFUSEE: { bgClass: 'status-danger-bg', textClass: 'status-danger-text' },
  SUSPENDUE: { bgClass: 'status-neutral-bg', textClass: 'status-neutral-text' }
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
