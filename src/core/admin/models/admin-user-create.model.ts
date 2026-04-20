import {
  AdminAssistantPermission,
  AdminUserRole,
} from './admin-user.types';

// Centralise les payloads de creation admin-driven.
export type AdminPasswordMode = 'MANUAL' | 'GENERATED';

export interface AdminManagedUserCreateBasePayload {
  readonly prenom: string;
  readonly nom: string;
  readonly email: string;
  readonly telephone: string;
  readonly passwordMode: AdminPasswordMode;
  readonly password?: string | null;
}

export interface AdminCreateAdminPayload
  extends AdminManagedUserCreateBasePayload {}

export interface AdminCreatePatientPayload
  extends AdminManagedUserCreateBasePayload {}

export interface AdminCreateAssistantPayload
  extends AdminManagedUserCreateBasePayload {
  readonly pharmacieId: number;
  readonly permissions: ReadonlyArray<AdminAssistantPermission>;
}

export interface AdminCreatePharmacienWithNewPharmacyPayload
  extends AdminManagedUserCreateBasePayload {
  readonly pharmacyName: string;
}

export interface AdminCreatePharmacienForExistingPharmacyPayload
  extends AdminManagedUserCreateBasePayload {
  readonly pharmacieId: number;
}

export interface AdminUserCreationResponse {
  readonly message: string;
  readonly userId: number;
  readonly role: AdminUserRole;
  readonly pharmacieId: number | null;
  readonly replacedUserId: number | null;
  readonly createdByAdmin: boolean;
  readonly generatedPassword: string | null;
  readonly emailSent: boolean;
}
