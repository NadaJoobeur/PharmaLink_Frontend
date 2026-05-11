// Centralise les types exposes par la gestion admin des utilisateurs.
export type AdminUserRole = 'ADMIN' | 'PATIENT' | 'PHARMACIEN' | 'ASSISTANT';

// Liste ordonnee des roles disponibles pour le selecteur admin.
export const ADMIN_USER_ROLES: ReadonlyArray<AdminUserRole> = [
  'ADMIN',
  'PATIENT',
  'PHARMACIEN',
  'ASSISTANT',
];

export type AdminUserStatus = 'ACTIF' | 'INACTIF' | 'SUSPENDED';

export type AdminUserDisplayStatus = 'ACTIF' | 'SUSPENDU' | 'EN_ATTENTE_ACTIVATION';

export type AdminAssistantStatus = 'EN_ATTENTE_ACTIVATION' | 'ACTIVE';

export type AdminAssistantPermission =
  | 'RESERVATIONS'
  | 'STOCK'
  | 'NOTIFICATIONS'
  | 'RECLAMATIONS';
