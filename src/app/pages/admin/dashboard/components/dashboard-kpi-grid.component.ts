import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { AdminStatCardComponent } from '../../../../shared/components/admin/admin-stat-card/admin-stat-card.component';

export interface DashboardKpiItem {
  readonly label: string;
  readonly value: number;
  readonly icon: string;
  readonly tone: 'teal' | 'warning' | 'blue';
}

@Component({
  selector: 'app-dashboard-kpi-grid',
  standalone: true,
  imports: [AdminStatCardComponent],
  templateUrl: './dashboard-kpi-grid.component.html',
  styleUrl: './dashboard-kpi-grid.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardKpiGridComponent {
  readonly items = input.required<ReadonlyArray<DashboardKpiItem>>();
}
