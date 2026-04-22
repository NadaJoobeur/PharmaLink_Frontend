import { Reservation, ReservationStatus } from '../../../models/reservation.model';

export type AdminReservationFilter = 'all' | ReservationStatus;

export interface AdminReservationRecord extends Reservation {
  readonly pharmacyId: string;
  readonly pharmacyName: string;
  readonly pharmacyCity: string;
}

export interface AdminReservationStatusCounts {
  readonly all: number;
  readonly en_attente: number;
  readonly confirmee: number;
  readonly recuperee: number;
  readonly refusee: number;
  readonly expiree: number;
  readonly annulee: number;
}

export interface AdminReservationFilterOption {
  readonly value: AdminReservationFilter;
  readonly label: string;
}

export const ADMIN_RESERVATION_FILTER_OPTIONS: ReadonlyArray<AdminReservationFilterOption> = [
  { value: 'all', label: 'Toutes' },
  { value: ReservationStatus.EnAttente, label: 'En attente' },
  { value: ReservationStatus.Confirmee, label: 'Confirmées' },
  { value: ReservationStatus.Recuperee, label: 'Récupérées' },
  { value: ReservationStatus.Refusee, label: 'Refusées' },
  { value: ReservationStatus.Expiree, label: 'Expirées' },
  { value: ReservationStatus.Annulee, label: 'Annulées' }
];
