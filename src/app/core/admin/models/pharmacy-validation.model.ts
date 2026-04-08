export type PharmacyFilter = 'all' | 'EN_ATTENTE' | 'VALIDEE' | 'REFUSEE';

export type PharmacyDocumentType = 'cnopt' | 'autorisation';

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
  readonly VALIDEE: number;
  readonly REFUSEE: number;
}

export interface PharmacyRejectReasonOption {
  readonly label: string;
  readonly value: string;
}

export const PHARMACY_REJECT_REASONS: ReadonlyArray<PharmacyRejectReasonOption> = [
  {
    label: 'Documents illisibles',
    value: 'Les documents fournis sont illisibles ou incomplets.'
  },
  {
    label: 'CNOPT invalide',
    value: "L'attestation d'inscription au CNOPT est invalide ou expirée."
  },
  {
    label: 'Autorisation invalide',
    value: "L'autorisation d'ouverture de pharmacie est invalide ou non conforme."
  },
  {
    label: 'Informations incohérentes',
    value: 'Les informations déclarées ne correspondent pas aux documents fournis.'
  },
  {
    label: 'Adresse ou GPS incohérents',
    value: "L'adresse ou la localisation GPS est incohérente."
  },
  {
    label: 'Pièces manquantes',
    value: 'Des pièces justificatives obligatoires sont manquantes.'
  },
  {
    label: 'Compléments nécessaires',
    value: "Le dossier nécessite des compléments d'information."
  },
  {
    label: 'Suspicion de non-conformité',
    value: 'Suspicion de document non authentique ou non conforme.'
  }
];
