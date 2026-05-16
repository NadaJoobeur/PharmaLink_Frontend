export type AdminMedicationStockLevel = 'disponible' | 'faible' | 'rupture';

export type AdminMedicationFilter = 'all' | AdminMedicationStockLevel;

export type BackendAdminMedicationStockStatus =
  | 'DISPONIBLE'
  | 'FAIBLE'
  | 'RUPTURE';

export type BackendMedicationForme =
  | 'COMPRIME'
  | 'GELULE'
  | 'POUDRE'
  | 'SIROP'
  | 'INJECTABLE'
  | 'POMMADE'
  | 'SUPPOSITOIRE';

export interface BackendAdminMedicationResponse {
  stockId: number;
  pharmacieId: number;
  pharmacieNom: string;
  pharmacieVille: string;
  medicamentId: number;
  nomCommercial: string;
  dci: string;
  dosage: string;
  dosageUnit: string;
  forme: BackendMedicationForme;
  laboratoire: string;
  quantite: number;
  prixVente: number;
  seuilAlerte: number;
  statutStock: BackendAdminMedicationStockStatus;
  dateMaj: string;
}

export interface BackendStockResponseDto {
  stockId: number;
  pharmacieId: number;
  medicamentId: number;
  nomCommercial: string;
  dci: string;
  dosage: string;
  dosageUnit: string;
  forme: BackendMedicationForme;
  laboratoire: string;
  quantite: number;
  prixVente: number;
  seuilAlerte: number;
  dateMaj: string;
}

export interface BackendStockCreateRequestDto {
  nomCommercial: string;
  dci: string;
  dosage: string;
  dosageUnit: string;
  forme: BackendMedicationForme;
  laboratoire: string;
  quantite: number;
  prixVente: number;
  seuilAlerte: number;
}

export interface BackendStockUpdateRequestDto {
  nomCommercial: string;
  dci: string;
  dosage: string;
  dosageUnit: string;
  forme: BackendMedicationForme;
  laboratoire: string;
  quantite: number;
  prixVente: number;
  seuilAlerte: number;
}

export interface AdminMedicationPharmacyOption {
  readonly id: string;
  readonly name: string;
  readonly city: string;
}

export interface AdminMedication {
  readonly id: string;
  readonly stockId: string;
  readonly medicamentId: string;
  readonly pharmacyId: string;
  readonly pharmacyName: string;
  readonly pharmacyCity: string;
  readonly name: string;
  readonly dci: string;
  readonly dosage: string;
  readonly dosageAmount: string;
  readonly dosageUnit: string;
  readonly forme: string;
  readonly laboratoire: string;
  readonly quantity: number;
  readonly threshold: number;
  readonly price: number;
  readonly stockLevel: AdminMedicationStockLevel;
  readonly updatedAt: string;
}

export interface AdminMedicationPayload {
  readonly pharmacyId: string;
  readonly name: string;
  readonly dci: string;
  readonly dosage: string;
  readonly dosageUnit: string;
  readonly forme: string;
  readonly laboratoire: string;
  readonly quantity: number;
  readonly threshold: number;
  readonly price: number;
}

export interface AdminMedicationCounts {
  readonly all: number;
  readonly disponible: number;
  readonly faible: number;
  readonly rupture: number;
}

export interface AdminMedicationFilterOption {
  readonly value: AdminMedicationFilter;
  readonly label: string;
}

export const ADMIN_MEDICATION_FILTER_OPTIONS: ReadonlyArray<AdminMedicationFilterOption> = [
  { value: 'all', label: 'Tous' },
  { value: 'disponible', label: 'Disponibles' },
  { value: 'faible', label: 'Stock faible' },
  { value: 'rupture', label: 'Rupture' }
];

export const ADMIN_MEDICATION_FORME_OPTIONS: ReadonlyArray<string> = [
  'Comprime',
  'Gelule',
  'Poudre',
  'Sirop',
  'Injectable',
  'Pommade',
  'Suppositoire'
];

export const ADMIN_MEDICATION_DOSAGE_UNIT_OPTIONS = ['mg', 'ug', 'g', 'ml', 'UI', '%', 'mg/ml'] as const;

export const ADMIN_MEDICATION_STOCK_LABELS: Readonly<Record<AdminMedicationStockLevel, string>> = {
  disponible: 'Disponible',
  faible: 'Faible',
  rupture: 'Rupture'
};
