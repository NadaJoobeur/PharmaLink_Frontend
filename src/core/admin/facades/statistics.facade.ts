import { Injectable, computed, inject, signal } from '@angular/core';

import { StatisticsService, StatisticsData } from '../services/statistics.service';

@Injectable({ providedIn: 'root' })
export class StatisticsFacade {
  private readonly service = inject(StatisticsService);

  private readonly statisticsDataState = signal<StatisticsData | null>(null);
  private readonly loadingState = signal<boolean>(false);
  private readonly errorState = signal<string | null>(null);

  readonly statisticsData = computed(() => this.statisticsDataState());
  readonly loading = computed(() => this.loadingState());
  readonly error = computed(() => this.errorState());

  loadStatistics(): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    this.service.getStatisticsData().subscribe({
      next: (data) => {
        this.statisticsDataState.set(data);
        this.loadingState.set(false);
      },
      error: () => {
        this.loadingState.set(false);
        this.errorState.set('Impossible de charger les statistiques.');
      }
    });
  }
}
