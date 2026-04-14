import { PharmacyDocumentType } from '../models/pharmacy-validation.model';

export interface PharmacyDocumentInfo {
  readonly title: string;
  readonly fileName: string;
}

export const DEFAULT_DOCUMENT_READ_STATE = {
  cnopt: false,
  autorisation: false
} as const;

export const PHARMACY_DOCUMENTS: ReadonlyArray<PharmacyDocumentType> = ['cnopt', 'autorisation'];

export const PHARMACY_DOCUMENT_INFO: Record<PharmacyDocumentType, PharmacyDocumentInfo> = {
  cnopt: {
    title: "Attestation d'inscription au CNOPT",
    fileName: 'attestation_cnopt.pdf'
  },
  autorisation: {
    title: "Autorisation d'ouverture de pharmacie",
    fileName: 'autorisation_ouverture.pdf'
  }
};
