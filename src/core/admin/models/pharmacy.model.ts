import { AdminUserDisplayStatus } from './admin-user.types';

// Ce fichier definit le modele utilise par l ecran admin des pharmacies.
export type PharmacyStatus =
  | 'EN_ATTENTE'
  | 'APPROUVEE'
  | 'ACTIVE'
  | 'REFUSEE'
  | 'SUSPENDUE';

export interface Pharmacy {
  readonly id: string;
  readonly name: string;
  readonly owner: string;
  readonly city: string;
  readonly phone: string;
  readonly email: string;
  readonly address: string;
  readonly openingHours: string;
  readonly documentsCount: number;
  readonly createdAt: string;
  readonly updatedAt: string | null;
  readonly activationLinkSentAt: string | null;
  readonly invitationExpiree: boolean;
  readonly refusalReason: string | null;
  readonly status: PharmacyStatus;
  readonly ownerActivationStatus?: AdminUserDisplayStatus | null;
}
