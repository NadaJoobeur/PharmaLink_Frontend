import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';

import { UserManagementFacade } from '../../../core/admin/facades/user-management.facade';
import { UserRoleFilter, USER_ROLE_FILTER_OPTIONS } from '../../../core/admin/models/user-management.model';
import { AdminEmptyStateComponent } from '../../../shared/components/admin/admin-empty-state/admin-empty-state.component';
import { AdminPageHeaderComponent } from '../../../shared/components/admin/admin-page-header/admin-page-header.component';
import { AdminSearchFilterBarComponent } from '../../../shared/components/admin/admin-search-filter-bar/admin-search-filter-bar.component';
import { UserMobileListComponent } from './components/user-mobile-list.component';
import { UserSummaryCardsComponent } from './components/user-summary-cards.component';
import { UserTableComponent } from './components/user-table.component';

@Component({
  selector: 'app-user-management-page',
  standalone: true,
  imports: [
    AdminEmptyStateComponent,
    AdminPageHeaderComponent,
    AdminSearchFilterBarComponent,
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
}

function isUserRoleFilter(value: string): value is UserRoleFilter {
  return value === 'all' || value === 'pharmacien' || value === 'patient';
}
