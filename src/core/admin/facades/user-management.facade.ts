import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { AppUser, CreateUserPayload, UpdateUserPayload } from '../models/user.model';
import { UserRoleFilter } from '../models/user-management.model';
import { UserManagementService } from '../services/user-management.service';

interface UserModalState {
  readonly open: boolean;
  readonly mode: 'create' | 'edit';
  readonly user: AppUser | null;
}

interface DeleteConfirmState {
  readonly open: boolean;
  readonly userId: string | null;
}

@Injectable({ providedIn: 'root' })
export class UserManagementFacade {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(UserManagementService);

  private readonly usersState = signal<ReadonlyArray<AppUser>>([]);
  private readonly searchState = signal<string>('');
  private readonly roleFilterState = signal<UserRoleFilter>('all');
  private readonly loadingState = signal<boolean>(false);
  private readonly errorState = signal<string | null>(null);
  private readonly modalState = signal<UserModalState>({ open: false, mode: 'create', user: null });
  private readonly deleteConfirmState = signal<DeleteConfirmState>({ open: false, userId: null });
  private readonly successState = signal<string | null>(null);

  readonly users = computed(() => this.usersState());
  readonly search = computed(() => this.searchState());
  readonly roleFilter = computed(() => this.roleFilterState());
  readonly loading = computed(() => this.loadingState());
  readonly error = computed(() => this.errorState());
  readonly modal = computed(() => this.modalState());
  readonly deleteConfirm = computed(() => this.deleteConfirmState());
  readonly success = computed(() => this.successState());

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
      patient: users.filter((user) => user.role === 'patient').length,
      assistant: users.filter((user) => user.role === 'assistant').length,
      admin: users.filter((user) => user.role === 'admin').length
    };
  });

  loadUsers(): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    this.service
      .getUsers()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((users) => {
        this.usersState.set(users);
        this.loadingState.set(false);
      });
  }

  setSearch(value: string): void {
    this.searchState.set(value);
  }

  setRoleFilter(filter: UserRoleFilter): void {
    this.roleFilterState.set(filter);
  }

  openCreateModal(): void {
    this.modalState.set({ open: true, mode: 'create', user: null });
  }

  openEditModal(user: AppUser): void {
    this.modalState.set({ open: true, mode: 'edit', user });
  }

  closeModal(): void {
    this.modalState.set({ open: false, mode: 'create', user: null });
  }

  openDeleteConfirm(userId: string): void {
    this.deleteConfirmState.set({ open: true, userId });
  }

  closeDeleteConfirm(): void {
    this.deleteConfirmState.set({ open: false, userId: null });
  }

  clearSuccess(): void {
    this.successState.set(null);
  }

  createUser(payload: CreateUserPayload): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    this.service
      .createUser(this.usersState(), payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((users) => {
        this.usersState.set(users);
        this.loadingState.set(false);
        this.closeModal();
        this.successState.set('Utilisateur cree avec succes');
      });
  }

  updateUser(id: string, payload: UpdateUserPayload): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    this.service
      .updateUser(this.usersState(), id, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((users) => {
        this.usersState.set(users);
        this.loadingState.set(false);
        this.closeModal();
        this.successState.set('Utilisateur modifie avec succes');
      });
  }

  confirmDelete(): void {
    const userId = this.deleteConfirmState().userId;
    if (!userId) {
      return;
    }

    this.loadingState.set(true);
    this.errorState.set(null);

    this.service
      .deleteUser(this.usersState(), userId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((users) => {
        this.usersState.set(users);
        this.loadingState.set(false);
        this.closeDeleteConfirm();
        this.successState.set('Utilisateur supprime avec succes');
      });
  }

  toggleUserActive(id: string): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    this.service
      .toggleUserActive(this.usersState(), id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((users) => {
        this.usersState.set(users);
        this.loadingState.set(false);
      });
  }
}
