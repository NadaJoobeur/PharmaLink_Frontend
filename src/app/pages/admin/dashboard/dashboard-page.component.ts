import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { AdminDashboardFacade } from '../../../../core/admin/facades/admin-dashboard.facade';
import { DashboardStats } from '../../../../core/admin/models/admin-dashboard.model';
import { AdminPageHeaderComponent } from '../../../shared/components/admin/admin-page-header/admin-page-header.component';
import { DashboardAlertBannerComponent } from './components/dashboard-alert-banner/dashboard-alert-banner.component';
import { DashboardBlockedReservationsComponent } from './components/dashboard-blocked-reservations/dashboard-blocked-reservations.component';
import { DashboardKpiGridComponent, DashboardKpiItem } from './components/dashboard-kpi-grid/dashboard-kpi-grid.component';
import { DashboardUrgentPharmaciesComponent } from './components/dashboard-urgent-pharmacies/dashboard-urgent-pharmacies.component';
import { DashboardUrgentReclamationsComponent } from './components/dashboard-urgent-reclamations/dashboard-urgent-reclamations.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    AdminPageHeaderComponent,
    DashboardAlertBannerComponent,
    DashboardKpiGridComponent,
    DashboardBlockedReservationsComponent,
    DashboardUrgentReclamationsComponent,
    DashboardUrgentPharmaciesComponent
  ],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardPageComponent implements OnInit {
  private readonly router = inject(Router);
  protected readonly facade = inject(AdminDashboardFacade);

  readonly dashboardData = this.facade.dashboardData;

  readonly kpis = computed((): ReadonlyArray<DashboardKpiItem> => {
    const stats = this.dashboardData()?.stats as DashboardStats | undefined;
    if (!stats) return [];

    return [
      {
        label: 'Pharmacies actives',
        sublabel: 'établissements validés',
        value: stats.activePharmacies,
        isAnchor: true,
        trend: { delta: '+2', label: 'ce mois', up: true }
      },
      {
        label: 'Pharmaciens',
        sublabel: 'inscrits et actifs',
        value: stats.totalPharmaciens,
        trend: { delta: '+1', label: 'ce mois', up: true }
      },
      {
        label: 'Assistants',
        sublabel: 'rattachés à une pharmacie',
        value: stats.totalAssistants,
        trend: { delta: '+2', label: 'ce mois', up: true }
      },
      {
        label: 'Patients',
        sublabel: 'utilisateurs enregistrés',
        value: stats.totalPatients,
        trend: { delta: '+3', label: 'cette semaine', up: true }
      }
    ];
  });

  ngOnInit(): void {
    this.facade.loadDashboard();
  }

  navigate(path: string): void {
    this.router.navigateByUrl(path);
  }
}
