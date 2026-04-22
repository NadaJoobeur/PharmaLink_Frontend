import { Injectable, computed, inject, signal } from '@angular/core';

import { AdminDashboardService, DashboardData } from '../services/admin-dashboard.service';

@Injectable({ providedIn: 'root' })
export class AdminDashboardFacade {
  private readonly service = inject(AdminDashboardService);

  private readonly _data = signal<DashboardData | null>(null);
  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);

  readonly loading = computed(() => this._loading());
  readonly error = computed(() => this._error());
  readonly dashboardData = computed(() => this._data());

  // Computed signals exposés directement aux composants enfants
  readonly criticalAlerts = computed(() => this._data()?.criticalAlerts ?? []);
  readonly urgentPharmacies = computed(() => this._data()?.urgentPharmacies ?? []);
  readonly blockedReservations = computed(() => this._data()?.blockedReservations ?? []);
  readonly urgentReclamations = computed(() => this._data()?.urgentReclamations ?? []);

  readonly hasCriticalAlerts = computed(() => this.criticalAlerts().length > 0);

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
}