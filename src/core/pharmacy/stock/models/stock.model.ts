// Modeles du stock pharmacie partages entre le service et les composants.
export type BackendFormeGalenique =
  | 'COMPRIME'
  | 'GELULE'
  | 'POUDRE'
  | 'SIROP'
  | 'INJECTABLE'
  | 'POMMADE'
  | 'SUPPOSITOIRE';

export type StockLevel = 'disponible' | 'faible' | 'rupture';

export type StockFilter = 'all' | 'disponible' | 'faible' | 'rupture';

export const STOCK_FORME_OPTIONS = [
  'Comprime',
  'Capsule',
  'Poudre',
  'Sirop',
  'Injectable',
  'Pommade',
  'Suppositoire',
] as const;

export const STOCK_DOSAGE_UNIT_OPTIONS = ['mg', 'ug', 'g', 'ml', 'UI', '%', 'mg/ml'] as const;

export interface StockResponseDto {
  stockId: number;
  pharmacieId: number;
  medicamentId: number;
  nomCommercial: string;
  dci: string;
  dosage: string;
  dosageUnit: string;
  forme: BackendFormeGalenique;
  laboratoire: string;
  quantite: number;
  prixVente: number;
  seuilAlerte: number;
  dateMaj: string;
}

export interface StockCreateRequestDto {
  nomCommercial: string;
  dci: string;
  dosage: string;
  dosageUnit: string;
  forme: BackendFormeGalenique;
  laboratoire: string;
  quantite: number;
  prixVente: number;
  seuilAlerte: number;
}

export interface StockUpdateRequestDto {
  nomCommercial: string;
  dci: string;
  dosage: string;
  dosageUnit: string;
  forme: BackendFormeGalenique;
  laboratoire: string;
  quantite: number;
  prixVente: number;
  seuilAlerte: number;
}

export interface StockAlertItem {
  readonly id: string;
  readonly medicamentId?: string;
  readonly pharmacieId?: string;
  readonly forme: string;
  readonly price: number;
  readonly name: string;
  readonly dosage: string;
  readonly dosageAmount: string;
  readonly dosageUnit: string;
  readonly dci: string;
  readonly laboratoire: string;
  readonly quantity: number;
  readonly threshold: number;
  readonly stockLevel: StockLevel;
  readonly updatedAt?: string;
}
