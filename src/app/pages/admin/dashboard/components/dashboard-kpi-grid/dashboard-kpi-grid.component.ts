import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgClass } from '@angular/common';

export interface DashboardKpiTrend {
  readonly delta: string;   // ex: "+2", "+12%"
  readonly label: string;   // ex: "ce mois", "cette semaine"
  readonly up: boolean;
}

export interface DashboardKpiItem {
  readonly label: string;
  readonly sublabel?: string;
  readonly value: string | number;
  readonly isAnchor?: boolean;
  readonly trend?: DashboardKpiTrend;
}

@Component({
  selector: 'app-dashboard-kpi-grid',
  standalone: true,
  imports: [NgClass],
  templateUrl: './dashboard-kpi-grid.component.html',
  styleUrl: './dashboard-kpi-grid.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardKpiGridComponent {
  readonly items = input.required<ReadonlyArray<DashboardKpiItem>>();
}
