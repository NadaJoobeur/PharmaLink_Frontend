import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Chart, ChartData, ChartOptions } from 'chart.js';

import { AdminDashboardFacade } from '../../../../core/admin/facades/admin-dashboard.facade';
import { AdminPageHeaderComponent } from '../../../shared/components/admin/admin-page-header/admin-page-header.component';
import { DashboardKpiGridComponent } from './components/dashboard-kpi-grid.component';
import { DashboardMonthlyChartComponent } from './components/dashboard-monthly-chart.component';
import { DashboardPendingPharmaciesComponent } from './components/dashboard-pending-pharmacies.component';
import { DashboardTopMedicationsComponent } from './components/dashboard-top-medications.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    AdminPageHeaderComponent,
    DashboardKpiGridComponent,
    DashboardMonthlyChartComponent,
    DashboardPendingPharmaciesComponent,
    DashboardTopMedicationsComponent
  ],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardPageComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly facade = inject(AdminDashboardFacade);

  readonly loading = this.facade.loading;
  readonly error = this.facade.error;
  readonly dashboardData = this.facade.dashboardData;

  readonly kpis = computed(() => {
    const data = this.dashboardData();
    if (!data) {
      return [];
    }

    return [
      { label: 'Utilisateurs Inscrits', value: data.stats.activePharmacies, iconKey: 'building' as const, tone: 'teal' as const },
      { label: 'Pharmacies Actives', value: data.stats.pendingPharmacies, iconKey: 'clock' as const, tone: 'warning' as const },
      { label: 'Assistants Actifs', value: data.stats.totalPatients, iconKey: 'users' as const, tone: 'blue' as const },
      { label: 'Patients inscrits', value: data.stats.totalPatients, iconKey: 'users' as const, tone: 'blue' as const }
    ];
  });

  readonly lineChartData = computed<ChartData<'line'>>(() => {
    const data = this.dashboardData();
    return {
      labels: data?.monthlyStats.map((item) => item.month) ?? [],
      datasets: [
        {
          data: data?.monthlyStats.map((item) => item.reservations) ?? [],
          label: 'Reservations',
          borderColor: '#0EA5A4',
          backgroundColor: '#0EA5A420',
          borderWidth: 2,
          pointRadius: 4,
          pointBackgroundColor: '#0EA5A4',
          tension: 0.3
        },
        {
          data: data?.monthlyStats.map((item) => item.pharmacies) ?? [],
          label: 'Pharmacies',
          borderColor: '#2563EB',
          backgroundColor: '#2563EB20',
          borderWidth: 2,
          pointRadius: 4,
          pointBackgroundColor: '#2563EB',
          tension: 0.3
        }
      ]
    };
  });

  readonly lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#6B7280',
          boxWidth: 12,
          boxHeight: 12,
          generateLabels: (chart) => {
            const labels = Chart.defaults.plugins.legend.labels.generateLabels(chart);
            return labels.map((item) => ({
              ...item,
              lineWidth: 0,
              strokeStyle: 'transparent',
              fillStyle: item.strokeStyle
            }));
          },
          font: {
            size: 12
          }
        }
      }
    },
    scales: {
      x: {
        border: {
          display: false
        },
        grid: {
          color: '#F3F4F6'
        },
        ticks: {
          color: '#9CA3AF',
          font: {
            size: 12
          }
        }
      },
      y: {
        border: {
          display: false
        },
        grid: {
          color: '#F3F4F6'
        },
        ticks: {
          color: '#9CA3AF',
          font: {
            size: 12
          }
        }
      }
    }
  };

  ngOnInit(): void {
    this.facade.loadDashboard();
  }

  navigateToPharmacies(): void {
    this.router.navigate(['/admin/pharmacies']);
  }
}