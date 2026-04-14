import { Injectable, inject } from '@angular/core';
import { catchError, combineLatest, map, Observable, of } from 'rxjs';

import { AdminDashboardRepository } from '../repositories/admin-dashboard.repository';
import { StatisticsRepository } from '../repositories/statistics.repository';
import {
  AdminStats,
  CityStatPoint,
  MonthlyStatPoint,
  ReservationStatPoint,
  ReservationStatusDistribution,
  TopMedication
} from '../models/statistics.model';

export interface StatisticsData {
  readonly stats: AdminStats;
  readonly monthlyStats: ReadonlyArray<MonthlyStatPoint>;
  readonly reservationStatusDistribution: ReadonlyArray<ReservationStatusDistribution>;
  readonly cityStats: ReadonlyArray<CityStatPoint>;
  readonly topMedications: ReadonlyArray<TopMedication>;
  readonly reservationWeeklyStats: ReadonlyArray<ReservationStatPoint>;
}

// Ce fichier prÃ©pare les donnÃ©es de la page statistiques admin.
// Il agrÃ¨ge les donnÃ©es utiles aux cartes et aux graphiques.
@Injectable({ providedIn: 'root' })
export class StatisticsService {
  private readonly statsRepository = inject(StatisticsRepository);
  private readonly dashboardRepository = inject(AdminDashboardRepository);

  // Cette mÃ©thode charge toutes les donnÃ©es nÃ©cessaires aux statistiques.
  // Elle considÃ¨re maintenant qu'une pharmacie active porte le statut ACTIVE.
  getStatisticsData(): Observable<StatisticsData> {
    return combineLatest([
      this.dashboardRepository.getPharmacies(),
      this.dashboardRepository.getUsers(),
      this.statsRepository.getMonthlyStats(),
      this.statsRepository.getReservationStatusDistribution(),
      this.statsRepository.getCityStats(),
      this.statsRepository.getTopMedications(),
      this.statsRepository.getReservationWeeklyStats()
    ]).pipe(
      map(([pharmacies, users, monthlyStats, reservationStatusDistribution, cityStats, topMedications, reservationWeeklyStats]) => {
        const stats: AdminStats = {
          activePharmacies: pharmacies.filter((pharmacy) => pharmacy.status === 'ACTIVE').length,
          pendingPharmacies: pharmacies.filter((pharmacy) => pharmacy.status === 'EN_ATTENTE').length,
          totalPatients: users.filter((user) => user.role === 'patient').length,
          totalReservations: 1248,
          confirmationRate: 78
        };

        return {
          stats,
          monthlyStats,
          reservationStatusDistribution,
          cityStats,
          topMedications,
          reservationWeeklyStats
        };
      }),
      catchError(() =>
        of({
          stats: {
            activePharmacies: 0,
            pendingPharmacies: 0,
            totalPatients: 0,
            totalReservations: 0,
            confirmationRate: 0
          },
          monthlyStats: [],
          reservationStatusDistribution: [],
          cityStats: [],
          topMedications: [],
          reservationWeeklyStats: []
        })
      )
    );
  }
}
