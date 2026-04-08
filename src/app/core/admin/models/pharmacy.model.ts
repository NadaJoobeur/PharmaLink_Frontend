export type PharmacyStatus = 'EN_ATTENTE' | 'VALIDEE' | 'REFUSEE';

export interface Pharmacy {
  readonly id: string;
  readonly name: string;
  readonly owner: string;
  readonly city: string;
  readonly phone: string;
  readonly email: string;
  readonly address: string;
  readonly openingHours: string;
  readonly documentsCount: number;
  readonly createdAt: string;
  readonly status: PharmacyStatus;
}
