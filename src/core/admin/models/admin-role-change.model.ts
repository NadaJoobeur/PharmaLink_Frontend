import { AdminUserDetail } from './admin-user-detail.model';
import { AdminAssistantPermission, AdminUserRole } from './admin-user.types';

// Mode du changement de role : definitif ou temporaire.
export type AdminRoleChangeMode = 'DEFINITIF' | 'TEMPORAIRE';

// Payload envoye au backend pour changer le role d un utilisateur.
export interface AdminRoleChangePayload {
  readonly nouveauRole: AdminUserRole;
  readonly definitif: boolean;
  // Date d expiration ISO, obligatoire si definitif = false.
  readonly dateFinRoleTemporaire: string | null;
  // Obligatoire si nouveauRole = PHARMACIEN ou ASSISTANT.
  readonly pharmacieId: number | null;
  // Utilise uniquement si nouveauRole = ASSISTANT.
  readonly permissions: ReadonlyArray<AdminAssistantPermission> | null;
}

// Reponse du backend apres un changement de role.
export interface AdminRoleChangeResponse {
  readonly utilisateur: AdminUserDetail;
  readonly messageInfo: string;
}
