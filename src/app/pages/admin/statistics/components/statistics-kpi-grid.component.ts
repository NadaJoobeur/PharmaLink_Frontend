import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { AdminStats } from '../../../../core/admin/models/statistics.model';
import { AdminStatCardComponent } from '../../../../shared/components/admin/admin-stat-card/admin-stat-card.component';

@Component({
  selector: 'app-statistics-kpi-grid',
  standalone: true,
  imports: [AdminStatCardComponent],
  templateUrl: './statistics-kpi-grid.component.html',
  styleUrl: './statistics-kpi-grid.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StatisticsKpiGridComponent {
  readonly stats = input.required<AdminStats>();
}
