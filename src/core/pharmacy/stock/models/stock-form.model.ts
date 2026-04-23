// Modeles du formulaire de creation et de modification du stock pharmacie.
export interface StockFormValue {
  name: string;
  dci: string;
  dosage: string;
  dosageUnit: string;
  forme: string;
  laboratoire: string;
  quantity: number;
  threshold: number;
  price: number;
}
