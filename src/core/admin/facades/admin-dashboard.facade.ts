import { Injectable, computed, inject, signal } from '@angular/core';

import { AdminDashboardService, DashboardData } from '../services/admin-dashboard.service';

@Injectable({ providedIn: 'root' })
export class AdminDashboardFacade {
  private readonly service = inject(AdminDashboardService);

  private readonly dashboardDataState = signal<DashboardData | null>(null);
  private readonly loadingState = signal<boolean>(false);
  private readonly errorState = signal<string | null>(null);

  readonly dashboardData = computed(() => this.dashboardDataState());
  readonly loading = computed(() => this.loadingState());
  readonly error = computed(() => this.errorState());

  loadDashboard(): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    this.service.getDashboardData().subscribe({
      next: (data) => {
        this.dashboardDataState.set(data);
        this.loadingState.set(false);
      },
      error: () => {
        this.loadingState.set(false);
        this.errorState.set('Impossible de charger le tableau de bord.');
      }
    });
  }
}
