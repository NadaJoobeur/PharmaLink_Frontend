import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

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
  readonly chartOptions = input.required<ChartOptions>();
}
