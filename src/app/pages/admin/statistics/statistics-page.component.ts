import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';

import { StatisticsFacade } from '../../../../core/admin/facades/statistics.facade';
import { AdminPageHeaderComponent } from '../../../shared/components/admin/admin-page-header/admin-page-header.component';
import { BiKpiBandComponent } from './components/bi-kpi-band.component';
import { BiPharmacyFunnelComponent } from './components/bi-pharmacy-funnel.component';
import { BiReservationFlowComponent } from './components/bi-reservation-flow.component';
import { BiReclamationMatrixComponent } from './components/bi-reclamation-matrix.component';
import { BiTerritorialCoverageComponent } from './components/bi-territorial-coverage.component';
import { BiTopMedicationsComponent } from './components/bi-top-medications.component';
import { BiUserActivityComponent } from './components/bi-user-activity.component';

@Component({
  selector: 'app-statistics-page',
  standalone: true,
  imports: [
    AdminPageHeaderComponent,
    BiKpiBandComponent,
    BiPharmacyFunnelComponent,
    BiReservationFlowComponent,
    BiReclamationMatrixComponent,
    BiTerritorialCoverageComponent,
    BiTopMedicationsComponent,
    BiUserActivityComponent
  ],
  templateUrl: './statistics-page.component.html',
  styleUrl: './statistics-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StatisticsPageComponent implements OnInit {
  protected readonly facade = inject(StatisticsFacade);

  // Horodatage de génération formaté (fr)
  readonly generatedLabel = computed(() => {
    const iso = this.facade.generatedAt();
    if (!iso) return '';
    const date = new Date(iso);
    return date.toLocaleString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  });

  ngOnInit(): void {
    this.facade.loadStatistics();
  }
}
