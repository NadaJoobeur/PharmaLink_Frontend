export type StockLevel = 'disponible' | 'faible' | 'rupture';

export type StockFilter = 'all' | 'disponible' | 'faible' | 'rupture';

export interface StockAlertItem {
  readonly forme: string;
  readonly price: number;
  readonly id: string;
  readonly name: string;
  readonly dosage: string;
  readonly dci: string;
  readonly laboratoire: string;
  readonly quantity: number;
  readonly threshold: number;
  readonly stockLevel: StockLevel;
}
