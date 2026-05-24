export type PharmacyStockLevel = 'high' | 'low' | 'out';

export interface PharmacyMedicationStock {
  readonly medicationId: string;
  readonly medicationName?: string;
  readonly available: boolean;
  readonly stock: PharmacyStockLevel;
}

export interface Pharmacy {
  readonly id: string;
  readonly name: string;
  readonly address: string;
  readonly distance: string;
  readonly distanceKm: number;
  readonly phone: string;
  readonly openNow: boolean;
  readonly hours: string;
  readonly lat: number;
  readonly lng: number;
  readonly medications: ReadonlyArray<PharmacyMedicationStock>;
}