import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import { CITY_STATS, MONTHLY_STATS, RESERVATION_STATUS_DISTRIBUTION, RESERVATION_WEEKLY_STATS, TOP_MEDICATIONS } from '../data/admin-mock.data';
import { CityStatPoint, MonthlyStatPoint, ReservationStatPoint, ReservationStatusDistribution, TopMedication } from '../models/statistics.model';

@Injectable({ providedIn: 'root' })
export class StatisticsRepository {
  getMonthlyStats(): Observable<ReadonlyArray<MonthlyStatPoint>> {
    return of(MONTHLY_STATS);
  }

  getReservationStatusDistribution(): Observable<ReadonlyArray<ReservationStatusDistribution>> {
    return of(RESERVATION_STATUS_DISTRIBUTION);
  }

  getCityStats(): Observable<ReadonlyArray<CityStatPoint>> {
    return of(CITY_STATS);
  }

  getTopMedications(): Observable<ReadonlyArray<TopMedication>> {
    return of(TOP_MEDICATIONS);
  }

  getReservationWeeklyStats(): Observable<ReadonlyArray<ReservationStatPoint>> {
    return of(RESERVATION_WEEKLY_STATS);
  }
}
