import { Injectable } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';

import { ReservationStatus } from '../../../models/reservation.model';
import { ADMIN_RESERVATION_DATA } from '../data/admin-operations-mock.data';
import { AdminReservationRecord } from '../models/reservation-management.model';

@Injectable({ providedIn: 'root' })
export class ReservationManagementRepository {
  private reservations: ReadonlyArray<AdminReservationRecord> = structuredClone(ADMIN_RESERVATION_DATA);

  getAll(): Observable<ReadonlyArray<AdminReservationRecord>> {
    return of(structuredClone(this.reservations)).pipe(delay(220));
  }

  getById(id: string): Observable<AdminReservationRecord> {
    const reservation = this.reservations.find((item) => item.id === id);

    if (!reservation) {
      return throwError(() => new Error(`Reservation introuvable: ${id}`));
    }

    return of(structuredClone(reservation)).pipe(delay(180));
  }

  updateStatus(id: string, status: ReservationStatus, refusalReason?: string): Observable<AdminReservationRecord> {
    const reservation = this.reservations.find((item) => item.id === id);

    if (!reservation) {
      return throwError(() => new Error(`Reservation introuvable: ${id}`));
    }

    const nowIso = new Date().toISOString();

    const updatedReservation: AdminReservationRecord = {
      ...reservation,
      status,
      updatedAt: nowIso,
      refusalReason: status === ReservationStatus.Refusee ? refusalReason ?? 'Aucune precision fournie.' : null,
      confirmedAt:
        status === ReservationStatus.Confirmee
          ? nowIso
          : status === ReservationStatus.Recuperee
            ? reservation.confirmedAt ?? nowIso
            : null,
      expiresAt:
        status === ReservationStatus.Confirmee
          ? new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString()
          : status === ReservationStatus.Recuperee
            ? reservation.expiresAt
            : null
    };

    this.reservations = this.reservations.map((item) => (item.id === id ? updatedReservation : item));

    return of(structuredClone(updatedReservation)).pipe(delay(240));
  }
}
