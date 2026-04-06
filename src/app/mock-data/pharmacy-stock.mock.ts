import { MedFormValue } from '../models/med-form.model';

/**
 * Donnée brute mockée côté front.
 * Pas de stockLevel ici : il sera calculé dans StockService.
 */
export type StockMedicationMock = MedFormValue & {
  id: string;
};

export const MOCK_MEDICATIONS: StockMedicationMock[] = [
  {
    id: 'med-1',
    name: 'Doliprane',
    dci: 'Paracétamol',
    dosage: '500 mg',
    forme: 'Comprimé',
    laboratoire: 'Sanofi',
    quantity: 120,
    threshold: 20,
    price: 3.500,
  },
  {
    id: 'med-2',
    name: 'Augmentin',
    dci: 'Amoxicilline + Acide clavulanique',
    dosage: '1 g',
    forme: 'Comprimé',
    laboratoire: 'GSK',
    quantity: 8,
    threshold: 15,
    price: 18.900,
  },
  {
    id: 'med-3',
    name: 'Ventoline',
    dci: 'Salbutamol',
    dosage: '100 mcg',
    forme: 'Inhalateur',
    laboratoire: 'GSK',
    quantity: 0,
    threshold: 10,
    price: 12.000,
  },
  {
    id: 'med-4',
    name: 'Smecta',
    dci: 'Diosmectite',
    dosage: '3 g',
    forme: 'Sachet',
    laboratoire: 'Ipsen',
    quantity: 45,
    threshold: 12,
    price: 8.750,
  },
  {
    id: 'med-5',
    name: 'Efferalgan',
    dci: 'Paracétamol',
    dosage: '1 g',
    forme: 'Comprimé effervescent',
    laboratoire: 'UPSA',
    quantity: 14,
    threshold: 15,
    price: 6.900,
  },
  {
    id: 'med-6',
    name: 'Aerius',
    dci: 'Desloratadine',
    dosage: '5 mg',
    forme: 'Comprimé',
    laboratoire: 'Organon',
    quantity: 32,
    threshold: 10,
    price: 14.200,
  },
  {
    id: 'med-7',
    name: 'Flagyl',
    dci: 'Métronidazole',
    dosage: '500 mg',
    forme: 'Comprimé',
    laboratoire: 'Sanofi',
    quantity: 5,
    threshold: 10,
    price: 9.400,
  },
  {
    id: 'med-8',
    name: 'Biseptine',
    dci: 'Chlorhexidine',
    dosage: '10 ml',
    forme: 'Solution',
    laboratoire: 'Bayer',
    quantity: 0,
    threshold: 6,
    price: 7.300,
  }
];