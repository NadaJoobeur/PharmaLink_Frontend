export type ReservationStatus =
  | 'all'
  | 'en_attente'
  | 'confirmee'
  | 'recuperee'
  | 'refusee'
  | 'expiree'
  | 'annulee';

export interface ReservationStatusTab {
  readonly value: ReservationStatus;
  readonly label: string;
  readonly count: number;
}

