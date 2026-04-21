import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';

import {
  ADMIN_MEDICATION_FILTER_OPTIONS,
  AdminMedicationFilter,
  AdminMedicationPayload
} from '../../../../core/admin/models/medication-management.model';
import { MedicationManagementFacade } from '../../../../core/admin/facades/medication-management.facade';
import { AdminConfirmModalComponent } from '../../../shared/components/admin/admin-confirm-modal/admin-confirm-modal.component';
import { AdminEmptyStateComponent } from '../../../shared/components/admin/admin-empty-state/admin-empty-state.component';
import { AdminPageHeaderComponent } from '../../../shared/components/admin/admin-page-header/admin-page-header.component';
import { AdminSearchFilterBarComponent } from '../../../shared/components/admin/admin-search-filter-bar/admin-search-filter-bar.component';
import { AdminSuccessToastComponent } from '../../../shared/components/admin/admin-success-toast/admin-success-toast.component';
import { MedicationFormModalComponent } from './components/medication-form-modal.component';
import { MedicationManagementTableComponent } from './components/medication-management-table.component';

@Component({
  selector: 'app-medication-management-page',
  standalone: true,
  imports: [
    AdminConfirmModalComponent,
    AdminEmptyStateComponent,
    AdminPageHeaderComponent,
    AdminSearchFilterBarComponent,
    AdminSuccessToastComponent,
    MedicationFormModalComponent,
    MedicationManagementTableComponent
  ],
  templateUrl: './medication-management-page.component.html',
  styleUrl: './medication-management-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MedicationManagementPageComponent implements OnInit {
  private readonly facade = inject(MedicationManagementFacade);

  readonly search = this.facade.search;
  readonly filter = this.facade.filter;
  readonly loading = this.facade.loading;
  readonly error = this.facade.error;
  readonly success = this.facade.success;
  readonly form = this.facade.form;
  readonly deleteConfirm = this.facade.deleteConfirm;
  readonly selectedMedication = this.facade.selectedMedication;
  readonly pharmacies = this.facade.pharmacies;
  readonly filterOptions = this.facade.filterOptions;
  readonly filteredMedications = this.facade.filteredMedications;

  ngOnInit(): void {
    this.facade.loadData();
  }

  setSearch(value: string): void {
    this.facade.setSearch(value);
  }

  setFilter(value: string): void {
    if (isAdminMedicationFilter(value)) {
      this.facade.setFilter(value);
    }
  }

  openCreate(): void {
    this.facade.openCreateModal();
  }

  openEdit(medicationId: string): void {
    this.facade.openEditModal(medicationId);
  }

  openDelete(medicationId: string): void {
    this.facade.openDeleteConfirm(medicationId);
  }

  closeForm(): void {
    this.facade.closeFormModal();
  }

  saveMedication(payload: AdminMedicationPayload): void {
    this.facade.saveMedication(payload);
  }

  closeDeleteConfirm(): void {
    this.facade.closeDeleteConfirm();
  }

  confirmDelete(): void {
    this.facade.deleteMedication();
  }

  clearSuccess(): void {
    this.facade.clearSuccess();
  }
}

function isAdminMedicationFilter(value: string): value is AdminMedicationFilter {
  return ADMIN_MEDICATION_FILTER_OPTIONS.some((option) => option.value === value);
}
