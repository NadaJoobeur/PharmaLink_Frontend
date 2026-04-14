export type AdminMedicationStockLevel = 'disponible' | 'faible' | 'rupture';

export type AdminMedicationFilter = 'all' | AdminMedicationStockLevel;

export interface AdminMedicationPharmacyOption {
  readonly id: string;
  readonly name: string;
  readonly city: string;
}

export interface AdminMedication {
  readonly id: string;
  readonly pharmacyId: string;
  readonly pharmacyName: string;
  readonly pharmacyCity: string;
  readonly name: string;
  readonly dci: string;
  readonly dosage: string;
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

export const ADMIN_MEDICATION_STOCK_LABELS: Readonly<Record<AdminMedicationStockLevel, string>> = {
  disponible: 'Disponible',
  faible: 'Faible',
  rupture: 'Rupture'
};
