import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

@Component({
  selector: 'app-dashboard-monthly-chart',
  standalone: true,
  imports: [BaseChartDirective],
  templateUrl: './dashboard-monthly-chart.component.html',
  styleUrl: './dashboard-monthly-chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardMonthlyChartComponent {
  readonly data = input.required<ChartData<'line'>>();
  readonly options = input.required<ChartOptions<'line'>>();
}
