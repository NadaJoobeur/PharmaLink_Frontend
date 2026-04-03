import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { AdminStatCardComponent, AdminStatCardIconKey } from '../../../../shared/components/admin/admin-stat-card/admin-stat-card.component';

export interface DashboardKpiItem {
  readonly label: string;
  readonly value: string | number;
  readonly supporting: string;
  readonly trend: string;
  readonly trendTone: 'up' | 'down' | 'neutral';
  readonly iconKey: AdminStatCardIconKey;
  readonly tone: 'teal' | 'warning' | 'blue' | 'neutral';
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
