import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of } from 'rxjs';

import { ReservationStatus } from '../../../models/reservation.model';
import { ReservationManagementRepository } from '../repositories/reservation-management.repository';
import { AdminReservationRecord } from '../models/reservation-management.model';

@Injectable({ providedIn: 'root' })
export class ReservationManagementService {
  private readonly repository = inject(ReservationManagementRepository);

  getReservations(): Observable<ReadonlyArray<AdminReservationRecord>> {
    return this.repository.getAll().pipe(catchError(() => of([])));
  }

  getReservationById(id: string): Observable<AdminReservationRecord | null> {
    return this.repository.getById(id).pipe(catchError(() => of(null)));
  }

  updateReservationStatus(
    id: string,
    status: ReservationStatus,
    refusalReason?: string
  ): Observable<AdminReservationRecord | null> {
    return this.repository.updateStatus(id, status, refusalReason).pipe(catchError(() => of(null)));
  }
}
