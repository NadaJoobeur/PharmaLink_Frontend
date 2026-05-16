import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { UserManagementFacade } from '../../../../../../core/admin/facades/user-management.facade';
import {
  ADMIN_USER_ROLE_FILTER_OPTIONS,
  AdminUserRoleFilter
} from '../../../../../../core/admin/models/admin-user-filter.model';
import { AdminUserSummary } from '../../../../../../core/admin/models/admin-user-summary.model';
import { AdminConfirmModalComponent } from '../../../../../shared/components/admin/admin-confirm-modal/admin-confirm-modal.component';
import { AdminEmptyStateComponent } from '../../../../../shared/components/admin/admin-empty-state/admin-empty-state.component';
import { AdminPageHeaderComponent } from '../../../../../shared/components/admin/admin-page-header/admin-page-header.component';
import { AdminSearchFilterBarComponent } from '../../../../../shared/components/admin/admin-search-filter-bar/admin-search-filter-bar.component';
import { AdminSuccessToastComponent } from '../../../../../shared/components/admin/admin-success-toast/admin-success-toast.component';
import { UserMobileListComponent } from '../../components/user-mobile-list/user-mobile-list.component';
import { UserSummaryCardsComponent } from '../../components/user-summary-cards/user-summary-cards.component';
import { UserTableComponent } from '../../components/user-table/user-table.component';

@Component({
  selector: 'app-user-management-page',
  standalone: true,
  imports: [
    AdminConfirmModalComponent,
    AdminEmptyStateComponent,
    AdminPageHeaderComponent,
    AdminSearchFilterBarComponent,
    AdminSuccessToastComponent,
    UserSummaryCardsComponent,
    UserTableComponent,
    UserMobileListComponent
  ],
  templateUrl: './user-management-page.component.html',
  styleUrl: './user-management-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserManagementPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly facade = inject(UserManagementFacade);

  readonly users = this.facade.users;
  readonly photoUrls = this.facade.photoUrls;
  readonly stats = this.facade.stats;
  readonly search = this.facade.search;
  readonly roleFilter = this.facade.roleFilter;
  readonly loading = this.facade.loading;
  readonly deleting = this.facade.isDeleting;
  readonly error = this.facade.error;
  readonly success = this.facade.success;
  readonly deleteConfirmVisible = this.facade.deleteConfirmVisible;
  readonly pendingDeletion = this.facade.pendingDeletion;

  readonly roleFilterOptions = computed(() =>
    ADMIN_USER_ROLE_FILTER_OPTIONS.map((option) => ({
      value: option.value,
      label: option.label,
      count: this.getFilterCount(option.value)
    }))
  );

  ngOnInit(): void {
    this.facade.loadUsers();

    if (this.route.snapshot.queryParamMap.get('deleted') === '1') {
      this.facade.showSuccess('Utilisateur supprimé avec succès.');
    }
  }

  openCreate(): void {
    this.router.navigate(['/admin/users/new']);
  }

  setSearch(value: string): void {
    this.facade.setSearch(value);
  }

  setFilter(value: string): void {
    if (isAdminUserRoleFilter(value)) {
      this.facade.setRoleFilter(value);
    }
  }

  openUserDetail(userId: number): void {
    this.facade.openUserDetail(userId);
  }

  openUserEdit(userId: number): void {
    this.facade.openUserEdit(userId);
  }

  openDelete(user: AdminUserSummary): void {
    this.facade.openDeleteConfirm(user);
  }

  closeDeleteConfirm(): void {
    this.facade.closeDeleteConfirm();
  }

  confirmDelete(): void {
    this.facade.deleteUser();
  }

  clearSuccess(): void {
    this.facade.clearSuccess();
  }

  private getFilterCount(filter: AdminUserRoleFilter): number {
    const stats = this.stats();

    switch (filter) {
      case 'ADMIN':
        return stats.admins;
      case 'PATIENT':
        return stats.patients;
      case 'PHARMACIEN':
        return stats.pharmaciens;
      case 'ASSISTANT':
        return stats.assistants;
      default:
        return stats.total;
    }
  }
}
function isAdminUserRoleFilter(value: string): value is AdminUserRoleFilter {
  return (
    value === 'all' ||
    value === 'ADMIN' ||
    value === 'PATIENT' ||
    value === 'PHARMACIEN' ||
    value === 'ASSISTANT'
  );
}

