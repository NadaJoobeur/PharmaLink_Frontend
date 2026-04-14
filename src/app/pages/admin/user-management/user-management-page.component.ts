import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';

import { UserManagementFacade } from '../../../../core/admin/facades/user-management.facade';
import { AppUser, CreateUserPayload, UpdateUserPayload } from '../../../../core/admin/models/user.model';
import { UserRoleFilter, USER_ROLE_FILTER_OPTIONS } from '../../../../core/admin/models/user-management.model';
import { AdminConfirmModalComponent } from '../../../shared/components/admin/admin-confirm-modal/admin-confirm-modal.component';
import { AdminEmptyStateComponent } from '../../../shared/components/admin/admin-empty-state/admin-empty-state.component';
import { AdminPageHeaderComponent } from '../../../shared/components/admin/admin-page-header/admin-page-header.component';
import { AdminSearchFilterBarComponent } from '../../../shared/components/admin/admin-search-filter-bar/admin-search-filter-bar.component';
import { UserFormModalComponent } from './components/user-form-modal.component';
import { UserMobileListComponent } from './components/user-mobile-list.component';
import { UserSummaryCardsComponent } from './components/user-summary-cards.component';
import { UserTableComponent } from './components/user-table.component';

@Component({
  selector: 'app-user-management-page',
  standalone: true,
  imports: [
    AdminConfirmModalComponent,
    AdminEmptyStateComponent,
    AdminPageHeaderComponent,
    AdminSearchFilterBarComponent,
    UserFormModalComponent,
    UserSummaryCardsComponent,
    UserTableComponent,
    UserMobileListComponent
  ],
  templateUrl: './user-management-page.component.html',
  styleUrl: './user-management-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserManagementPageComponent implements OnInit {
  private readonly facade = inject(UserManagementFacade);

  readonly users = this.facade.users;
  readonly filteredUsers = this.facade.filteredUsers;
  readonly counts = this.facade.counts;
  readonly search = this.facade.search;
  readonly roleFilter = this.facade.roleFilter;
  readonly loading = this.facade.loading;
  readonly error = this.facade.error;
  readonly modal = this.facade.modal;
  readonly deleteConfirm = this.facade.deleteConfirm;
  readonly success = this.facade.success;

  readonly roleFilterOptions = computed(() =>
    USER_ROLE_FILTER_OPTIONS.map((option) => ({
      value: option.value,
      label: option.label,
      count: this.counts()[option.value]
    }))
  );

  ngOnInit(): void {
    this.facade.loadUsers();
  }

  setSearch(value: string): void {
    this.facade.setSearch(value);
  }

  setFilter(value: string): void {
    if (isUserRoleFilter(value)) {
      this.facade.setRoleFilter(value);
    }
  }

  toggleUser(id: string): void {
    this.facade.toggleUserActive(id);
  }

  openCreateModal(): void {
    this.facade.openCreateModal();
  }

  openEditModal(user: AppUser): void {
    this.facade.openEditModal(user);
  }

  closeModal(): void {
    this.facade.closeModal();
  }

  onCreateUser(payload: CreateUserPayload): void {
    this.facade.createUser(payload);
  }

  onUpdateUser(payload: UpdateUserPayload): void {
    const userId = this.modal().user?.id;
    if (userId) {
      this.facade.updateUser(userId, payload);
    }
  }

  openDeleteConfirm(userId: string): void {
    this.facade.openDeleteConfirm(userId);
  }

  closeDeleteConfirm(): void {
    this.facade.closeDeleteConfirm();
  }

  confirmDelete(): void {
    this.facade.confirmDelete();
  }

  clearSuccess(): void {
    this.facade.clearSuccess();
  }
}

function isUserRoleFilter(value: string): value is UserRoleFilter {
  return value === 'all' || value === 'pharmacien' || value === 'patient' || value === 'assistant' || value === 'admin';
}