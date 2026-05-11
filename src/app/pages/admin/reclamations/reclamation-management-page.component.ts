import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import {
  ADMIN_RECLAMATION_STATUS_FILTER_OPTIONS,
  AdminReclamationResponsePayload,
  ReclamationSourceFilter,
  ReclamationStatusFilter
} from '../../../../core/admin/models/reclamation-management.model';
import { ReclamationManagementFacade } from '../../../../core/admin/facades/reclamation-management.facade';
import { AdminEmptyStateComponent } from '../../../shared/components/admin/admin-empty-state/admin-empty-state.component';
import { AdminPageHeaderComponent } from '../../../shared/components/admin/admin-page-header/admin-page-header.component';
import { AdminSearchFilterBarComponent } from '../../../shared/components/admin/admin-search-filter-bar/admin-search-filter-bar.component';
import { ReclamationManagementTableComponent } from './components/reclamation-management-table.component';
import { ReclamationResponseModalComponent } from './components/reclamation-response-modal.component';

@Component({
  selector: 'app-reclamation-management-page',
  standalone: true,
  imports: [
    AdminEmptyStateComponent,
    AdminPageHeaderComponent,
    AdminSearchFilterBarComponent,
    ReclamationManagementTableComponent,
    ReclamationResponseModalComponent
  ],
  templateUrl: './reclamation-management-page.component.html',
  styleUrl: './reclamation-management-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReclamationManagementPageComponent implements OnInit {
  private readonly facade = inject(ReclamationManagementFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly search = this.facade.search;
  readonly statusFilter = this.facade.statusFilter;
  readonly roleFilter = this.facade.roleFilter;
  readonly loading = this.facade.loading;
  readonly error = this.facade.error;
  readonly success = this.facade.success;
  readonly treatment = this.facade.treatment;
  readonly selectedReclamation = this.facade.selectedReclamation;
  readonly statusFilterOptions = this.facade.statusFilterOptions;
  readonly roleFilterOptions = this.facade.roleFilterOptions;
  readonly filteredReclamations = this.facade.filteredReclamations;

  ngOnInit(): void {
    this.facade.loadReclamations();

    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const focusedReclamationId = params.get('focus');

        if (focusedReclamationId) {
          this.facade.openTreatment(focusedReclamationId);
        }
      });
  }

  setSearch(value: string): void {
    this.facade.setSearch(value);
  }

  setStatusFilter(value: string): void {
    if (isStatusFilter(value)) {
      this.facade.setStatusFilter(value);
    }
  }

  setRoleFilter(value: ReclamationSourceFilter): void {
    this.facade.setRoleFilter(value);
  }

  openTreatment(reclamationId: string): void {
    this.facade.openTreatment(reclamationId);
  }

  closeTreatment(): void {
    this.facade.closeTreatment();
  }

  sendResponse(payload: AdminReclamationResponsePayload): void {
    this.facade.submitResponse(payload);
  }

  clearSuccess(): void {
    this.facade.clearSuccess();
  }
}

function isStatusFilter(value: string): value is ReclamationStatusFilter {
  return ADMIN_RECLAMATION_STATUS_FILTER_OPTIONS.some((option) => option.value === value);
}
