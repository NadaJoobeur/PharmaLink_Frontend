import { PharmacyStatus } from './pharmacy.model';

// Porte une pharmacie eligible a un flux de creation admin.
export type AdminUserPharmacySelectionFlow =
  | 'ASSISTANT'
  | 'PHARMACIEN_EXISTING';

export interface AdminUserPharmacyOption {
  readonly id: number;
  readonly name: string;
  readonly city: string | null;
  readonly status: PharmacyStatus;
  readonly activePharmacienId: number | null;
  readonly activePharmacienFullName: string | null;
}
