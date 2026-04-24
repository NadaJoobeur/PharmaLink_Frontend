import {
  AdminAssistantStatus,
  AdminUserDisplayStatus,
  AdminUserRole,
  AdminUserStatus,
} from './admin-user.types';

// Decrit une ligne utilisateur dans la liste admin.
export interface AdminUserSummary {
  readonly id: number;
  readonly prenom: string;
  readonly nom: string;
  readonly email: string;
  readonly telephone: string | null;
  readonly role: AdminUserRole;
  readonly statut: AdminUserStatus;
  readonly displayStatus: AdminUserDisplayStatus | null;
  readonly statutAssistant: AdminAssistantStatus | null;
  readonly dateInscription: string;
  readonly createdByAdmin: boolean;
  readonly photoPath: string | null;
  readonly pharmacieId: number | null;
  readonly pharmacieName: string | null;
}
