import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';

import { StatisticsFacade } from '../../../core/admin/facades/statistics.facade';
import { AdminPageHeaderComponent } from '../../../shared/components/admin/admin-page-header/admin-page-header.component';
import { StatisticsKpiGridComponent } from './components/statistics-kpi-grid.component';
import { StatisticsMainGridComponent } from './components/statistics-main-grid.component';
import { StatisticsWeeklyChartComponent } from './components/statistics-weekly-chart.component';

@Component({
  selector: 'app-statistics-page',
  standalone: true,
  imports: [AdminPageHeaderComponent, StatisticsKpiGridComponent, StatisticsMainGridComponent, StatisticsWeeklyChartComponent],
  templateUrl: './statistics-page.component.html',
  styleUrl: './statistics-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StatisticsPageComponent implements OnInit {
  private readonly facade = inject(StatisticsFacade);

  readonly loading = this.facade.loading;
  readonly error = this.facade.error;
  readonly statisticsData = this.facade.statisticsData;

  readonly areaData = computed<ChartData<'line'>>(() => {
    const data = this.statisticsData();
    return {
      labels: data?.monthlyStats.map((item) => item.month) ?? [],
      datasets: [
        {
          data: data?.monthlyStats.map((item) => item.reservations) ?? [],
          label: 'Reservations',
          borderColor: '#0EA5A4',
          backgroundColor: '#0EA5A430',
          fill: true,
          tension: 0.4
        }
      ]
    };
  });

  readonly pieData = computed<ChartData<'doughnut'>>(() => {
    const data = this.statisticsData();
    return {
      labels: data?.reservationStatusDistribution.map((item) => item.name) ?? [],
      datasets: [
        {
          data: data?.reservationStatusDistribution.map((item) => item.value) ?? [],
          backgroundColor: data?.reservationStatusDistribution.map((item) => item.color) ?? []
        }
      ]
    };
  });

  readonly cityBarData = computed<ChartData<'bar'>>(() => {
    const data = this.statisticsData();
    return {
      labels: data?.cityStats.map((item) => item.city) ?? [],
      datasets: [
        { data: data?.cityStats.map((item) => item.pharmacies) ?? [], label: 'Pharmacies', backgroundColor: '#2563EB' },
        { data: data?.cityStats.map((item) => item.reservations) ?? [], label: 'Reservations', backgroundColor: '#0EA5A4' }
      ]
    };
  });

  readonly medicationBarData = computed<ChartData<'bar'>>(() => {
    const data = this.statisticsData();
    return {
      labels: data?.topMedications.map((item) => item.name) ?? [],
      datasets: [
        {
          data: data?.topMedications.map((item) => item.searches) ?? [],
          label: 'Recherches',
          backgroundColor: ['#0EA5A4', '#2563EB', '#16A34A', '#D97706', '#DC2626']
        }
      ]
    };
  });

  readonly weeklyBarData = computed<ChartData<'bar'>>(() => {
    const data = this.statisticsData();
    return {
      labels: data?.reservationWeeklyStats.map((item) => item.day) ?? [],
      datasets: [
        { data: data?.reservationWeeklyStats.map((item) => item.reservations) ?? [], label: 'Total', backgroundColor: '#E5E7EB' },
        { data: data?.reservationWeeklyStats.map((item) => item.confirmees) ?? [], label: 'Confirmees', backgroundColor: '#0EA5A4' },
        { data: data?.reservationWeeklyStats.map((item) => item.refusees) ?? [], label: 'Refusees', backgroundColor: '#DC2626' }
      ]
    };
  });

  readonly chartOptions: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: '#6B7280', boxWidth: 10 }
      }
    },
    scales: {
      x: { ticks: { color: '#9CA3AF' }, grid: { color: '#F3F4F6' } },
      y: { ticks: { color: '#9CA3AF' }, grid: { color: '#F3F4F6' } }
    }
  };

  ngOnInit(): void {
    this.facade.loadStatistics();
  }
}
