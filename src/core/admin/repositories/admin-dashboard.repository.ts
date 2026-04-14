import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import { MONTHLY_STATS, PHARMACY_DATA, TOP_MEDICATIONS, USER_DATA } from '../data/admin-mock.data';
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
}
