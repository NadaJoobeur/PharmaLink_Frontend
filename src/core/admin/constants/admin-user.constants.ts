import {
  AdminAssistantStatus,
  AdminUserDisplayStatus,
  AdminUserRole,
  AdminUserStatus
} from '../models/admin-user.types';

// Centralise les labels de role et de statut de la gestion admin des utilisateurs.
export const ADMIN_USER_ROLE_LABELS: Readonly<Record<AdminUserRole, string>> = {
  ADMIN: 'Admin',
  PATIENT: 'Patient',
  PHARMACIEN: 'Pharmacien',
  ASSISTANT: 'Assistant'
};

export const ADMIN_USER_STATUS_LABELS: Readonly<Record<AdminUserStatus, string>> = {
  ACTIF: 'Actif',
  INACTIF: 'Inactif',
  SUSPENDED: 'Suspendu'
};

export const ADMIN_USER_DISPLAY_STATUS_LABELS: Readonly<Record<AdminUserDisplayStatus, string>> = {
  ACTIF: 'Actif',
  SUSPENDU: 'Suspendu',
  EN_ATTENTE_ACTIVATION: 'En attente d activation'
};

export const ADMIN_ASSISTANT_STATUS_LABELS: Readonly<Record<AdminAssistantStatus, string>> = {
  EN_ATTENTE_ACTIVATION: 'En attente d activation',
  ACTIVE: 'Active'
};

// Retourne le statut affiche a partir du champ derive ou du statut brut.
export function resolveAdminUserDisplayStatus(
  displayStatus: AdminUserDisplayStatus | null | undefined,
  rawStatus: AdminUserStatus
): AdminUserDisplayStatus {
  if (displayStatus) {
    return displayStatus;
  }

  switch (rawStatus) {
    case 'SUSPENDED':
      return 'SUSPENDU';
    case 'INACTIF':
      return 'EN_ATTENTE_ACTIVATION';
    case 'ACTIF':
    default:
      return 'ACTIF';
  }
}
