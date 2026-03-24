import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';

import { PharmacyValidationFacade } from '../../../core/admin/facades/pharmacy-validation.facade';
import { Pharmacy } from '../../../core/admin/models/pharmacy.model';
import { AdminAlertBannerComponent } from '../../../shared/components/admin/admin-alert-banner/admin-alert-banner.component';
import { AdminConfirmModalComponent } from '../../../shared/components/admin/admin-confirm-modal/admin-confirm-modal.component';
import { AdminEmptyStateComponent } from '../../../shared/components/admin/admin-empty-state/admin-empty-state.component';
import { AdminPageHeaderComponent } from '../../../shared/components/admin/admin-page-header/admin-page-header.component';
import { AdminSearchFilterBarComponent } from '../../../shared/components/admin/admin-search-filter-bar/admin-search-filter-bar.component';
import { PharmacyDetailModalComponent } from './components/pharmacy-detail-modal.component';
import { PharmacyValidationListComponent } from './components/pharmacy-validation-list.component';

@Component({
  selector: 'app-pharmacy-validation-page',
  standalone: true,
  imports: [
    AdminAlertBannerComponent,
    AdminConfirmModalComponent,
    AdminEmptyStateComponent,
    AdminPageHeaderComponent,
    AdminSearchFilterBarComponent,
    PharmacyDetailModalComponent,
    PharmacyValidationListComponent
  ],
  templateUrl: './pharmacy-validation-page.component.html',
  styleUrl: './pharmacy-validation-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PharmacyValidationPageComponent implements OnInit {
  private readonly facade = inject(PharmacyValidationFacade);

  readonly loading = this.facade.loading;
  readonly error = this.facade.error;
  readonly pharmacies = this.facade.pharmacies;
  readonly filteredPharmacies = this.facade.filteredPharmacies;
  readonly statusCounts = this.facade.statusCounts;
  readonly selectedPharmacy = this.facade.selectedPharmacy;
  readonly actionMessage = this.facade.actionMessage;
  readonly showRejectModal = this.facade.showRejectModal;
  readonly rejectReason = this.facade.rejectReason;
  readonly search = this.facade.search;
  readonly statusFilter = this.facade.statusFilter;

  readonly filterOptions = computed(() => [
    { value: 'all', label: 'Toutes', count: this.statusCounts().all },
    { value: 'pending', label: 'En attente', count: this.statusCounts().pending },
    { value: 'approved', label: 'Approuvees', count: this.statusCounts().approved },
    { value: 'rejected', label: 'Rejetees', count: this.statusCounts().rejected }
  ]);

  ngOnInit(): void {
    this.facade.loadPharmacies();
  }

  setSearch(value: string): void {
    this.facade.setSearch(value);
  }

  setFilter(value: string): void {
    if (value === 'all' || value === 'pending' || value === 'approved' || value === 'rejected') {
      this.facade.setStatusFilter(value);
    }
  }

  openDetail(pharmacy: Pharmacy): void {
    this.facade.selectPharmacy(pharmacy);
    this.facade.closeRejectModal();
  }

  closeDetail(): void {
    this.facade.selectPharmacy(null);
    this.facade.closeRejectModal();
  }

  approve(id: string): void {
    this.facade.approvePharmacy(id);
  }

  openReject(pharmacy: Pharmacy): void {
    this.facade.selectPharmacy(pharmacy);
    this.facade.openRejectModal();
  }

  setRejectReason(value: string): void {
    this.facade.setRejectReason(value);
  }

  reject(id: string): void {
    this.facade.rejectPharmacy(id);
  }
}
