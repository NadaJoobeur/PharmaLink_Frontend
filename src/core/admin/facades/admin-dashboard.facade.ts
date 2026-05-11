import { Injectable, computed, inject, signal } from '@angular/core';

import { DashboardCriticalAlert } from '../models/admin-dashboard.model';
import { AdminDashboardService, DashboardData } from '../services/admin-dashboard.service';

@Injectable({ providedIn: 'root' })
export class AdminDashboardFacade {
  private readonly service = inject(AdminDashboardService);

  private readonly _data = signal<DashboardData | null>(null);
  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);
  private readonly _dismissedReclamationIds = signal<ReadonlySet<string>>(new Set());
  private readonly _dismissedBlockedReservationIds = signal<ReadonlySet<string>>(new Set());
  private readonly _dismissedPharmacyIds = signal<ReadonlySet<string>>(new Set());

  readonly loading = computed(() => this._loading());
  readonly error = computed(() => this._error());
  readonly dashboardData = computed(() => this._data());

  readonly urgentPharmacies = computed(() =>
    (this._data()?.urgentPharmacies ?? []).filter(
      (pharmacy) => !this._dismissedPharmacyIds().has(pharmacy.id)
    )
  );

  readonly blockedReservations = computed(() =>
    (this._data()?.blockedReservations ?? []).filter(
      (reservation) => !this._dismissedBlockedReservationIds().has(reservation.id)
    )
  );

  readonly urgentReclamations = computed(() =>
    (this._data()?.urgentReclamations ?? []).filter(
      (reclamation) => !this._dismissedReclamationIds().has(reclamation.id)
    )
  );

  readonly criticalAlerts = computed((): ReadonlyArray<DashboardCriticalAlert> => {
    const blockedReservations = this.blockedReservations();
    const urgentReclamations = this.urgentReclamations();
    const overduePharmacies = this.urgentPharmacies();

    return [
      {
        type: 'blocked_reservations',
        count: blockedReservations.length,
        maxAgeLabel: blockedReservations[0]?.waitingAgeLabel ?? '',
        routerLink: '/admin/reclamations'
      },
      {
        type: 'urgent_reclamations',
        count: urgentReclamations.length,
        maxAgeLabel: urgentReclamations[0]?.openAgeLabel ?? '',
        routerLink: '/admin/reclamations'
      },
      {
        type: 'overdue_pharmacies',
        count: overduePharmacies.length,
        maxAgeLabel: overduePharmacies[0]?.waitingAgeLabel ?? '',
        routerLink: '/admin/pharmacies'
      }
    ];
  });

  readonly hasCriticalAlerts = computed(() => this.dashboardData() !== null);

  loadDashboard(): void {
    this._loading.set(true);
    this._error.set(null);

    this.service.getDashboardData().subscribe({
      next: (data) => {
        this._data.set(data);
        this._loading.set(false);
      },
      error: () => {
        this._loading.set(false);
        this._error.set('Impossible de charger le tableau de bord.');
      }
    });
  }

  dismissUrgentReclamation(id: string): void {
    this._dismissedReclamationIds.update((current) => new Set(current).add(id));
  }

  dismissBlockedReservation(id: string): void {
    this._dismissedBlockedReservationIds.update((current) => new Set(current).add(id));
  }

  dismissUrgentPharmacy(id: string): void {
    this._dismissedPharmacyIds.update((current) => new Set(current).add(id));
  }
}
