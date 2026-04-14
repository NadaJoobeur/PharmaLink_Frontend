import { Injectable, inject } from '@angular/core';
import { catchError, combineLatest, map, Observable, of } from 'rxjs';

import { AdminDashboardRepository } from '../repositories/admin-dashboard.repository';
import { AdminStats, MonthlyStatPoint, TopMedication } from '../models/statistics.model';
import { Pharmacy } from '../models/pharmacy.model';

export interface DashboardData {
  readonly stats: AdminStats;
  readonly monthlyStats: ReadonlyArray<MonthlyStatPoint>;
  readonly topMedications: ReadonlyArray<TopMedication>;
  readonly pendingPharmacies: ReadonlyArray<Pharmacy>;
}

// Ce fichier prépare les données du dashboard admin.
// Il agrège les données des repositories pour les cartes et les listes.
@Injectable({ providedIn: 'root' })
export class AdminDashboardService {
  private readonly repository = inject(AdminDashboardRepository);

  // Cette méthode charge toutes les données nécessaires au dashboard.
  // Elle considère maintenant qu'une pharmacie active porte le statut ACTIVE.
  getDashboardData(): Observable<DashboardData> {
    return combineLatest([
      this.repository.getMonthlyStats(),
      this.repository.getTopMedications(),
      this.repository.getPharmacies(),
      this.repository.getUsers()
    ]).pipe(
      map(([monthlyStats, topMedications, pharmacies, users]) => {
        const pendingPharmacies = pharmacies.filter((pharmacy) => pharmacy.status === 'EN_ATTENTE');
        const stats: AdminStats = {
          activePharmacies: pharmacies.filter((pharmacy) => pharmacy.status === 'ACTIVE').length,
          pendingPharmacies: pendingPharmacies.length,
          totalPatients: users.filter((user) => user.role === 'patient').length,
          totalReservations: 1248,
          confirmationRate: 78
        };

        return {
          stats,
          monthlyStats,
          topMedications,
          pendingPharmacies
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
          topMedications: [],
          pendingPharmacies: []
        })
      )
    );
  }
}
