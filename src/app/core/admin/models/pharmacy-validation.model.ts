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
