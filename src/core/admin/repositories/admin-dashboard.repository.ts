import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import { ReservationStatus } from '../../../models/reservation.model';
import { ADMIN_RECLAMATION_DATA, ADMIN_RESERVATION_DATA } from '../data/admin-operations-mock.data';
import { MONTHLY_STATS, PHARMACY_DATA, TOP_MEDICATIONS, USER_DATA } from '../data/admin-mock.data';
import { AdminReclamation } from '../models/reclamation-management.model';
import { AdminReservationRecord } from '../models/reservation-management.model';
import { MonthlyStatPoint, TopMedication } from '../models/statistics.model';
import { Pharmacy } from '../models/pharmacy.model';
import { AppUser } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AdminDashboardRepository {
  getMonthlyStats(): Observable<ReadonlyArray<MonthlyStatPoint>> {
    return of(MONTHLY_STATS);
  }

  getTopMedications(): Observable<ReadonlyArray<TopMedication>> {
    return of(TOP_MEDICATIONS);
  }

  getPharmacies(): Observable<ReadonlyArray<Pharmacy>> {
    return of(PHARMACY_DATA);
  }

  getUsers(): Observable<ReadonlyArray<AppUser>> {
    return of(USER_DATA);
  }

  // Exclut les réclamations déjà traitées — seules celles nécessitant une action admin remontent
  getActiveReclamations(): Observable<ReadonlyArray<AdminReclamation>> {
    return of(ADMIN_RECLAMATION_DATA.filter((r) => r.status !== 'traitee'));
  }

  // Retourne uniquement les réservations bloquées côté pharmacien
  getEnAttenteReservations(): Observable<ReadonlyArray<AdminReservationRecord>> {
    return of(ADMIN_RESERVATION_DATA.filter((r) => r.status === ReservationStatus.EnAttente));
  }

  // Toutes les réservations — utilisé par le module BI Statistics pour calculs globaux
  getAllReservations(): Observable<ReadonlyArray<AdminReservationRecord>> {
    return of(ADMIN_RESERVATION_DATA);
  }

  // Toutes les réclamations — utilisé par le module BI Statistics pour calculs globaux
  getAllReclamations(): Observable<ReadonlyArray<AdminReclamation>> {
    return of(ADMIN_RECLAMATION_DATA);
  }
}