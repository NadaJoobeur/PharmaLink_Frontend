import {
  AdminAssistantPermission,
  AdminAssistantStatus,
  AdminUserDisplayStatus,
  AdminUserRole,
  AdminUserStatus,
} from './admin-user.types';

// Decrit le detail complet d un utilisateur cote admin.
export interface AdminUserDetail {
  readonly id: number;
  readonly prenom: string;
  readonly nom: string;
  readonly email: string;
  readonly telephone: string | null;
  readonly photoPath: string | null;
  readonly role: AdminUserRole;
  readonly statut: AdminUserStatus;
  readonly displayStatus: AdminUserDisplayStatus | null;
  readonly createdByAdmin: boolean;
  readonly dateInscription: string;

  readonly latitude: number | null;
  readonly longitude: number | null;

  readonly totpConfigured: boolean | null;

  readonly pharmacieId: number | null;
  readonly pharmacieName: string | null;
  readonly pharmacienId: number | null;
  readonly pharmacienNomComplet: string | null;

  readonly permissions: ReadonlyArray<AdminAssistantPermission> | null;
  readonly statutAssistant: AdminAssistantStatus | null;
  readonly dateDernierEnvoiInvitation: string | null;
  readonly dateActivation: string | null;
}
