import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { AdminDashboardFacade } from '../../../../core/admin/facades/admin-dashboard.facade';
import { AdminPageHeaderComponent } from '../../../shared/components/admin/admin-page-header/admin-page-header.component';
import { DashboardAlertBannerComponent } from './components/dashboard-alert-banner/dashboard-alert-banner.component';
import { DashboardBlockedReservationsComponent } from './components/dashboard-blocked-reservations/dashboard-blocked-reservations.component';
import { DashboardUrgentPharmaciesComponent } from './components/dashboard-urgent-pharmacies/dashboard-urgent-pharmacies.component';
import { DashboardUrgentReclamationsComponent } from './components/dashboard-urgent-reclamations/dashboard-urgent-reclamations.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    AdminPageHeaderComponent,
    DashboardAlertBannerComponent,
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

  ngOnInit(): void {
    this.facade.loadDashboard();
  }

  navigate(path: string): void {
    this.router.navigateByUrl(path);
  }

  openReclamation(reclamationId: string): void {
    this.router.navigate(['/admin/reclamations'], {
      queryParams: { focus: reclamationId }
    });
  }

  openUrgentReclamation(reclamationId: string): void {
    this.facade.dismissUrgentReclamation(reclamationId);
    this.openReclamation(reclamationId);
  }

  openBlockedReservation(reclamationId: string): void {
    this.facade.dismissBlockedReservation(reclamationId);
    this.openReclamation(reclamationId);
  }

  removeUrgentReclamation(reclamationId: string): void {
    this.facade.dismissUrgentReclamation(reclamationId);
  }

  removeBlockedReservation(reclamationId: string): void {
    this.facade.dismissBlockedReservation(reclamationId);
  }

  openUrgentPharmacy(pharmacyId: string): void {
    this.router.navigate(['/admin/pharmacies'], {
      queryParams: { focus: pharmacyId }
    });
  }
}
