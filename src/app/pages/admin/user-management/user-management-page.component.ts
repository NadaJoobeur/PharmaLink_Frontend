import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';

import { UserManagementFacade } from '../../../core/admin/facades/user-management.facade';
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

  readonly roleFilterOptions = computed(() => [
    { value: 'all', label: 'Tous', count: this.counts().all },
    { value: 'pharmacien', label: 'Pharmaciens', count: this.counts().pharmacien },
    { value: 'patient', label: 'Patients', count: this.counts().patient }
  ]);

  ngOnInit(): void {
    this.facade.loadUsers();
  }

  setSearch(value: string): void {
    this.facade.setSearch(value);
  }

  setFilter(value: string): void {
    if (value === 'all' || value === 'pharmacien' || value === 'patient') {
      this.facade.setRoleFilter(value);
    }
  }

  toggleUser(id: string): void {
    this.facade.toggleUserActive(id);
  }
}
