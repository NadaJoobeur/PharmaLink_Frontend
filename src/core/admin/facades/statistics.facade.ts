import { Injectable, computed, inject, signal } from '@angular/core';

import { StatisticsService } from '../services/statistics.service';
import { BiStatisticsData } from '../models/bi-statistics.model';

@Injectable({ providedIn: 'root' })
export class StatisticsFacade {
  private readonly service = inject(StatisticsService);

  private readonly _data = signal<BiStatisticsData | null>(null);
  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);

  readonly statisticsData = computed(() => this._data());
  readonly loading = computed(() => this._loading());
  readonly error = computed(() => this._error());

  // Sections — computed signals exposés directement aux composants
  readonly headerKpis           = computed(() => this._data()?.headerKpis ?? null);
  readonly pharmacyFunnel       = computed(() => this._data()?.pharmacyFunnel ?? null);
  readonly reservationFlow      = computed(() => this._data()?.reservationFlow ?? null);
  readonly reclamationOverview  = computed(() => this._data()?.reclamationOverview ?? null);
  readonly territorialCoverage  = computed(() => this._data()?.territorialCoverage ?? null);
  readonly topMedications       = computed(() => this._data()?.topMedications ?? []);
  readonly userActivity         = computed(() => this._data()?.userActivity ?? null);
  readonly generatedAt          = computed(() => this._data()?.generatedAt ?? null);

  loadStatistics(): void {
    this._loading.set(true);
    this._error.set(null);

    this.service.getStatisticsData().subscribe({
      next: (data) => {
        this._data.set(data);
        this._loading.set(false);
      },
      error: () => {
        this._loading.set(false);
        this._error.set('Impossible de charger les statistiques.');
      }
    });
  }
}
