export type UserRole = 'ADMIN' | 'PATIENT' | 'PHARMACIEN' | 'ASSISTANT';

export type AssistantPermissionCode =
  | 'RESERVATIONS'
  | 'STOCK'
  | 'NOTIFICATIONS';

export interface CurrentUser {
  role: UserRole;
  email: string;
  nom: string;
  prenom: string;
  permissions: AssistantPermissionCode[];
  pharmacyId: number | null;
  pharmacyName: string | null;
}
