import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';

import { StatisticsFacade } from '../../../../core/admin/facades/statistics.facade';
import { AdminPageHeaderComponent } from '../../../shared/components/admin/admin-page-header/admin-page-header.component';
import { StatisticsKpiGridComponent } from './components/statistics-kpi-grid.component';
import { StatisticsMainGridComponent } from './components/statistics-main-grid.component';
import { StatisticsWeeklyChartComponent } from './components/statistics-weekly-chart.component';

const MEDICATION_COLORS: ReadonlyArray<string> = ['#0EA5A4', '#2563EB', '#16A34A', '#D97706', '#DC2626'];
const GRID_COLOR = '#F3F4F6';
const AXIS_TEXT_COLOR = '#9CA3AF';
const LEGEND_TEXT_COLOR = '#6B7280';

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
          pointRadius: 0,
          pointHoverRadius: 3,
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
          backgroundColor: data?.reservationStatusDistribution.map((item) => item.color) ?? [],
          borderWidth: 0
        }
      ]
    };
  });

  readonly cityBarData = computed<ChartData<'bar'>>(() => {
    const data = this.statisticsData();
    return {
      labels: data?.cityStats.map((item) => item.city) ?? [],
      datasets: [
        {
          data: data?.cityStats.map((item) => item.pharmacies) ?? [],
          label: 'Pharmacies',
          backgroundColor: '#2563EB',
          borderRadius: 4,
          borderSkipped: false,
          barThickness: 10
        },
        {
          data: data?.cityStats.map((item) => item.reservations) ?? [],
          label: 'Reservations',
          backgroundColor: '#0EA5A4',
          borderRadius: 4,
          borderSkipped: false,
          barThickness: 10
        }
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
          backgroundColor: MEDICATION_COLORS,
          borderRadius: 4,
          borderSkipped: false,
          maxBarThickness: 36
        }
      ]
    };
  });

  readonly weeklyBarData = computed<ChartData<'bar'>>(() => {
    const data = this.statisticsData();
    return {
      labels: data?.reservationWeeklyStats.map((item) => item.day) ?? [],
      datasets: [
        {
          data: data?.reservationWeeklyStats.map((item) => item.reservations) ?? [],
          label: 'Total',
          backgroundColor: '#E5E7EB',
          borderRadius: 4,
          borderSkipped: false,
          maxBarThickness: 24
        },
        {
          data: data?.reservationWeeklyStats.map((item) => item.confirmees) ?? [],
          label: 'Confirmees',
          backgroundColor: '#0EA5A4',
          borderRadius: 4,
          borderSkipped: false,
          maxBarThickness: 24
        },
        {
          data: data?.reservationWeeklyStats.map((item) => item.refusees) ?? [],
          label: 'Refusees',
          backgroundColor: '#DC2626',
          borderRadius: 4,
          borderSkipped: false,
          maxBarThickness: 24
        }
      ]
    };
  });

  readonly areaOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        titleFont: { size: 12 },
        bodyFont: { size: 12 },
        cornerRadius: 12,
        padding: 10
      }
    },
    scales: {
      x: {
        ticks: { color: AXIS_TEXT_COLOR, font: { size: 12 } },
        grid: { color: GRID_COLOR, drawTicks: false },
        border: { display: false }
      },
      y: {
        ticks: { color: AXIS_TEXT_COLOR, font: { size: 12 } },
        grid: { color: GRID_COLOR, drawTicks: false },
        border: { display: false }
      }
    }
  };

  readonly pieOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '62%',
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        titleFont: { size: 12 },
        bodyFont: { size: 12 },
        cornerRadius: 12,
        padding: 10
      }
    }
  };

  readonly cityBarOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: LEGEND_TEXT_COLOR,
          boxWidth: 12,
          boxHeight: 12,
          font: { size: 12 }
        }
      },
      tooltip: {
        titleFont: { size: 12 },
        bodyFont: { size: 12 },
        cornerRadius: 12,
        padding: 10
      }
    },
    scales: {
      x: {
        ticks: { color: AXIS_TEXT_COLOR, font: { size: 11 } },
        grid: { color: GRID_COLOR, drawTicks: false },
        border: { display: false }
      },
      y: {
        ticks: { color: LEGEND_TEXT_COLOR, font: { size: 12 } },
        grid: { display: false },
        border: { display: false }
      }
    }
  };

  readonly medicationBarOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        titleFont: { size: 12 },
        bodyFont: { size: 12 },
        cornerRadius: 12,
        padding: 10
      }
    },
    scales: {
      x: {
        ticks: { color: AXIS_TEXT_COLOR, font: { size: 11 } },
        grid: { display: false },
        border: { display: false }
      },
      y: {
        ticks: { color: AXIS_TEXT_COLOR, font: { size: 12 } },
        grid: { color: GRID_COLOR, drawTicks: false },
        border: { display: false }
      }
    }
  };

  readonly weeklyOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: LEGEND_TEXT_COLOR,
          boxWidth: 12,
          boxHeight: 12,
          font: { size: 12 }
        }
      },
      tooltip: {
        titleFont: { size: 12 },
        bodyFont: { size: 12 },
        cornerRadius: 12,
        padding: 10
      }
    },
    scales: {
      x: {
        ticks: { color: AXIS_TEXT_COLOR, font: { size: 12 } },
        grid: { color: GRID_COLOR, drawTicks: false },
        border: { display: false }
      },
      y: {
        ticks: { color: AXIS_TEXT_COLOR, font: { size: 12 } },
        grid: { color: GRID_COLOR, drawTicks: false },
        border: { display: false }
      }
    }
  };

  ngOnInit(): void {
    this.facade.loadStatistics();
  }
}