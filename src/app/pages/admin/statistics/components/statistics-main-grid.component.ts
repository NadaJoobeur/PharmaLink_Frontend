import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

import { ReservationStatusDistribution } from '../../../../../core/admin/models/statistics.model';

@Component({
  selector: 'app-statistics-main-grid',
  standalone: true,
  imports: [BaseChartDirective],
  templateUrl: './statistics-main-grid.component.html',
  styleUrl: './statistics-main-grid.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StatisticsMainGridComponent {
  readonly areaData = input.required<ChartData<'line'>>();
  readonly pieData = input.required<ChartData<'doughnut'>>();
  readonly cityBarData = input.required<ChartData<'bar'>>();
  readonly medicationBarData = input.required<ChartData<'bar'>>();
  readonly statusDistribution = input.required<ReadonlyArray<ReservationStatusDistribution>>();
  readonly areaOptions = input.required<ChartOptions<'line'>>();
  readonly pieOptions = input.required<ChartOptions<'doughnut'>>();
  readonly cityBarOptions = input.required<ChartOptions<'bar'>>();
  readonly medicationBarOptions = input.required<ChartOptions<'bar'>>();
}