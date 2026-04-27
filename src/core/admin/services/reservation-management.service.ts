import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of } from 'rxjs';

import { StatutReservation } from '../../pharmacy/reservations/models/pharmacy-reservation.model';
import { ReservationManagementRepository } from '../repositories/reservation-management.repository';
import { AdminReservation } from '../models/admin-reservation.model';

@Injectable({ providedIn: 'root' })
// Service facade legere entre la facade et le repository — absorbe les erreurs reseau.
export class ReservationManagementService {
  private readonly repository = inject(ReservationManagementRepository);

  // Retourne toutes les reservations ou tableau vide si erreur reseau.
  getReservations(): Observable<ReadonlyArray<AdminReservation>> {
    return this.repository.getAll().pipe(catchError(() => of([])));
  }

  // Retourne une reservation par id ou null si introuvable.
  getReservationById(id: string): Observable<AdminReservation | null> {
    return this.repository.getById(id).pipe(catchError(() => of(null)));
  }

  // Met a jour le statut et retourne la reservation mise a jour ou null si erreur.
  updateReservationStatus(
    id: string,
    statut: StatutReservation,
    motifRefus?: string
  ): Observable<AdminReservation | null> {
    return this.repository.updateStatus(id, statut, motifRefus).pipe(catchError(() => of(null)));
  }
}