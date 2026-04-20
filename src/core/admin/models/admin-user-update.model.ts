import {
  AdminAssistantPermission,
  AdminUserStatus
} from './admin-user.types';

// Decrit le payload envoye pour mettre a jour un utilisateur depuis l admin.
export interface AdminUserUpdatePayload {
  readonly prenom: string;
  readonly nom: string;
  readonly email: string;
  readonly telephone: string | null;
  readonly statut: AdminUserStatus;
  readonly latitude: number | null;
  readonly longitude: number | null;
  readonly permissions: ReadonlyArray<AdminAssistantPermission> | null;
}
