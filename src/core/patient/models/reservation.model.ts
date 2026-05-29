export type ReservationStatus =
  | 'pending'
  | 'confirmed'
  | 'refused'
  | 'cancelled'
  | 'expired'
  | 'retrieved';

export interface ReservationMedication {
  readonly medicationId: string;
  readonly quantity: number;
}

export interface ReservationHistoryEntry {
  readonly status: ReservationStatus;
  readonly date: string;
  readonly note?: string;
}

export interface Reservation {
  readonly id: string;
  readonly pharmacyId: string;
  readonly medications: ReadonlyArray<ReservationMedication>;
  readonly status: ReservationStatus;
  readonly createdAt: string;
  readonly deadline: string;
  readonly statusHistory: ReadonlyArray<ReservationHistoryEntry>;
  readonly hasOrdonnance?: boolean;
  readonly ordonnanceImageUrl?: string | null;
}
