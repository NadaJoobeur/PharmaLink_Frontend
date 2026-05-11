import { Injectable, inject } from '@angular/core';
import { Observable, map, of } from 'rxjs';

import { ReservationStatus } from '../../../models/reservation.model';
import { ADMIN_RECLAMATION_DATA, ADMIN_RESERVATION_DATA } from '../data/admin-operations-mock.data';
import { MONTHLY_STATS, TOP_MEDICATIONS, USER_DATA } from '../data/admin-mock.data';
import { AdminReclamation } from '../models/reclamation-management.model';
import { AdminReservationRecord } from '../models/reservation-management.model';
import { MonthlyStatPoint, TopMedication } from '../models/statistics.model';
import { Pharmacy } from '../models/pharmacy.model';
import { AppUser } from '../models/user.model';
import { PharmacyValidationRepository } from './pharmacy-validation.repository';
import { ReclamationManagementRepository } from './reclamation-management.repository';

@Injectable({ providedIn: 'root' })
export class AdminDashboardRepository {
  private readonly pharmacyValidationRepository = inject(PharmacyValidationRepository);
  private readonly reclamationManagementRepository = inject(ReclamationManagementRepository);

  getMonthlyStats(): Observable<ReadonlyArray<MonthlyStatPoint>> {
    return of(MONTHLY_STATS);
  }

  getTopMedications(): Observable<ReadonlyArray<TopMedication>> {
    return of(TOP_MEDICATIONS);
  }

  getPharmacies(): Observable<ReadonlyArray<Pharmacy>> {
    return this.pharmacyValidationRepository.getPharmacies();
  }

  getUsers(): Observable<ReadonlyArray<AppUser>> {
    return of(USER_DATA);
  }

  getActiveReclamations(): Observable<ReadonlyArray<AdminReclamation>> {
    return this.reclamationManagementRepository
      .getAll()
      .pipe(map((reclamations) => reclamations.filter((reclamation) => reclamation.status !== 'traitee')));
  }

  getEnAttenteReservations(): Observable<ReadonlyArray<AdminReservationRecord>> {
    return of(ADMIN_RESERVATION_DATA.filter((r) => r.status === ReservationStatus.EnAttente));
  }

  getAllReservations(): Observable<ReadonlyArray<AdminReservationRecord>> {
    return of(ADMIN_RESERVATION_DATA);
  }

  getAllReclamations(): Observable<ReadonlyArray<AdminReclamation>> {
    return of(ADMIN_RECLAMATION_DATA);
  }
}
