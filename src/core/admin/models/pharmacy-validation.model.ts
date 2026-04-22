// Ce fichier regroupe les types utilises par la page admin des pharmacies.

import { PharmacyStatus } from './pharmacy.model';

export type PharmacyFilter =
  | 'all'
  | 'EN_ATTENTE'
  | 'APPROUVEE'
  | 'ACTIVE'
  | 'REFUSEE'
  | 'SUSPENDUE';

export type PharmacyDocumentType = 'cnopt' | 'autorisation';
export type EditablePharmacyStatus = Extract<PharmacyStatus, 'ACTIVE' | 'SUSPENDUE'>;

export interface PharmacyDocumentReadState {
  readonly cnopt: boolean;
  readonly autorisation: boolean;
}

export interface PharmacyDocumentViewerState {
  readonly pharmacyId: string;
  readonly docType: PharmacyDocumentType;
  readonly checked: boolean;
}

export interface PharmacyStatusCount {
  readonly all: number;
  readonly EN_ATTENTE: number;
  readonly APPROUVEE: number;
  readonly ACTIVE: number;
  readonly REFUSEE: number;
  readonly SUSPENDUE: number;
}

export interface PharmacyRejectReasonOption {
  readonly label: string;
  readonly value: string;
}

export const PHARMACY_EDITABLE_STATUSES: ReadonlyArray<EditablePharmacyStatus> = [
  'ACTIVE',
  'SUSPENDUE'
];

export const PHARMACY_REJECT_REASONS: ReadonlyArray<PharmacyRejectReasonOption> = [
  {
    label: 'Documents illisibles',
    value: 'Les documents fournis sont illisibles ou incomplets.'
  },
  {
    label: 'CNOPT invalide',
    value: "L'attestation d'inscription au CNOPT est invalide ou expiree."
  },
  {
    label: 'Autorisation invalide',
    value: "L'autorisation d'ouverture de pharmacie est invalide ou non conforme."
  },
  {
    label: 'Informations incoherentes',
    value: 'Les informations declarees ne correspondent pas aux documents fournis.'
  },
  {
    label: 'Adresse ou GPS incoherents',
    value: "L'adresse ou la localisation GPS est incoherente."
  },
  {
    label: 'Pieces manquantes',
    value: 'Des pieces justificatives obligatoires sont manquantes.'
  },
  {
    label: 'Complements necessaires',
    value: "Le dossier necessite des complements d'information."
  },
  {
    label: 'Suspicion de non-conformite',
    value: 'Suspicion de document non authentique ou non conforme.'
  }
];
