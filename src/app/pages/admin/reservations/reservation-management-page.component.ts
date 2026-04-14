import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';

import { ReservationStatus } from '../../../../models/reservation.model';
import {
  AdminReservationFilter,
  ADMIN_RESERVATION_FILTER_OPTIONS
} from '../../../../core/admin/models/reservation-management.model';
import { ReservationManagementFacade } from '../../../../core/admin/facades/reservation-management.facade';
import { AdminAlertBannerComponent } from '../../../shared/components/admin/admin-alert-banner/admin-alert-banner.component';
import { AdminEmptyStateComponent } from '../../../shared/components/admin/admin-empty-state/admin-empty-state.component';
import { AdminPageHeaderComponent } from '../../../shared/components/admin/admin-page-header/admin-page-header.component';
import { AdminSearchFilterBarComponent } from '../../../shared/components/admin/admin-search-filter-bar/admin-search-filter-bar.component';
import { ReservationManagementTableComponent } from './components/reservation-management-table.component';

@Component({
  selector: 'app-reservation-management-page',
  standalone: true,
  imports: [
    AdminAlertBannerComponent,
    AdminEmptyStateComponent,
    AdminPageHeaderComponent,
    AdminSearchFilterBarComponent,
    ReservationManagementTableComponent
  ],
  templateUrl: './reservation-management-page.component.html',
  styleUrl: './reservation-management-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReservationManagementPageComponent implements OnInit {
  private readonly facade = inject(ReservationManagementFacade);
  private readonly router = inject(Router);

  readonly search = this.facade.search;
  readonly filter = this.facade.filter;
  readonly loading = this.facade.loading;
  readonly error = this.facade.error;
  readonly filterOptions = this.facade.filterOptions;
  readonly filteredReservations = this.facade.filteredReservations;

  ngOnInit(): void {
    this.facade.loadReservations();
  }

  setSearch(value: string): void {
    this.facade.setSearch(value);
  }

  setFilter(value: string): void {
    if (isAdminReservationFilter(value)) {
      this.facade.setFilter(value);
    }
  }

  openReservation(reservationId: string): void {
    this.router.navigate(['/admin/reservations', reservationId]);
  }
}

function isAdminReservationFilter(value: string): value is AdminReservationFilter {
  if (value === 'all') {
    return true;
  }

  return ADMIN_RESERVATION_FILTER_OPTIONS.some(
    (option) => option.value !== 'all' && option.value === value
  ) &&
    Object.values(ReservationStatus).includes(value as ReservationStatus);
}