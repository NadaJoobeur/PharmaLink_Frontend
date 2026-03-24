import { Injectable, computed, inject, signal } from '@angular/core';

import { AppUser, UserRole } from '../models/user.model';
import { UserManagementService } from '../services/user-management.service';

export type UserRoleFilter = UserRole | 'all';

@Injectable({ providedIn: 'root' })
export class UserManagementFacade {
  private readonly service = inject(UserManagementService);

  private readonly usersState = signal<ReadonlyArray<AppUser>>([]);
  private readonly searchState = signal<string>('');
  private readonly roleFilterState = signal<UserRoleFilter>('all');
  private readonly loadingState = signal<boolean>(false);
  private readonly errorState = signal<string | null>(null);

  readonly users = computed(() => this.usersState());
  readonly search = computed(() => this.searchState());
  readonly roleFilter = computed(() => this.roleFilterState());
  readonly loading = computed(() => this.loadingState());
  readonly error = computed(() => this.errorState());

  readonly filteredUsers = computed(() => {
    const users = this.usersState();
    const normalizedSearch = this.searchState().toLowerCase().trim();
    const roleFilter = this.roleFilterState();

    return users.filter((user) => {
      const fullName = `${user.prenom} ${user.nom}`.toLowerCase();
      const matchSearch = fullName.includes(normalizedSearch) || user.email.toLowerCase().includes(normalizedSearch);
      const matchRole = roleFilter === 'all' || user.role === roleFilter;
      return matchSearch && matchRole;
    });
  });

  readonly counts = computed(() => {
    const users = this.usersState();
    return {
      all: users.length,
      pharmacien: users.filter((user) => user.role === 'pharmacien').length,
      patient: users.filter((user) => user.role === 'patient').length
    };
  });

  loadUsers(): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    this.service.getUsers().subscribe({
      next: (users) => {
        this.usersState.set(users);
        this.loadingState.set(false);
      },
      error: () => {
        this.loadingState.set(false);
        this.errorState.set('Impossible de charger les utilisateurs.');
      }
    });
  }

  setSearch(value: string): void {
    this.searchState.set(value);
  }

  setRoleFilter(filter: UserRoleFilter): void {
    this.roleFilterState.set(filter);
  }

  toggleUserActive(id: string): void {
    this.loadingState.set(true);

    this.service.toggleUserActive(this.usersState(), id).subscribe({
      next: (users) => {
        this.usersState.set(users);
        this.loadingState.set(false);
      },
      error: () => {
        this.loadingState.set(false);
        this.errorState.set('Impossible de modifier le statut utilisateur.');
      }
    });
  }
}
