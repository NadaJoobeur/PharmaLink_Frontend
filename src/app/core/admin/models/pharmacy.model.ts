export type PharmacyStatus = 'pending' | 'approved' | 'rejected';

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
