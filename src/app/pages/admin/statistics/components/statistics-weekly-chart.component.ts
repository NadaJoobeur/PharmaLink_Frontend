import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

@Component({
  selector: 'app-statistics-weekly-chart',
  standalone: true,
  imports: [BaseChartDirective],
  templateUrl: './statistics-weekly-chart.component.html',
  styleUrl: './statistics-weekly-chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StatisticsWeeklyChartComponent {
  readonly data = input.required<ChartData<'bar'>>();
  readonly options = input.required<ChartOptions<'bar'>>();
}
