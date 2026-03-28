export type PharmacyFilter = 'all' | 'pending' | 'approved' | 'rejected';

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
  readonly pending: number;
  readonly approved: number;
  readonly rejected: number;
}
