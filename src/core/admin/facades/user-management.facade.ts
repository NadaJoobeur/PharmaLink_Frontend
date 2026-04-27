import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { catchError, forkJoin, map, of } from 'rxjs';

import { AdminUserRoleFilter } from '../models/admin-user-filter.model';
import { AdminUserSummary } from '../models/admin-user-summary.model';
import { AdminUsersListQuery } from '../models/admin-users-list-query.model';
import { AdminUsersStats } from '../models/admin-users-stats.model';
import { UserManagementService } from '../services/user-management.service';

// Porte l etat de la page admin de liste des utilisateurs.
@Injectable({ providedIn: 'root' })
export class UserManagementFacade {
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly service = inject(UserManagementService);

  private readonly usersState = signal<ReadonlyArray<AdminUserSummary>>([]);
  private readonly statsState = signal<AdminUsersStats>({
    total: 0,
    admins: 0,
    patients: 0,
    pharmaciens: 0,
    assistants: 0,
    actifs: 0,
    inactifs: 0,
    suspended: 0
  });
  private readonly searchState = signal<string>('');
  private readonly roleFilterState = signal<AdminUserRoleFilter>('all');
  private readonly loadingState = signal<boolean>(false);
  private readonly deletingState = signal<boolean>(false);
  private readonly errorState = signal<string | null>(null);
  private readonly successState = signal<string | null>(null);
  private readonly deleteConfirmVisibleState = signal<boolean>(false);
  private readonly pendingDeletionState = signal<AdminUserSummary | null>(null);
  private readonly photoUrlsState = signal<Readonly<Record<number, string | null>>>({});

  readonly users = computed(() => this.usersState());
  readonly stats = computed(() => this.statsState());
  readonly search = computed(() => this.searchState());
  readonly roleFilter = computed(() => this.roleFilterState());
  readonly loading = computed(() => this.loadingState());
  readonly isDeleting = computed(() => this.deletingState());
  readonly error = computed(() => this.errorState());
  readonly success = computed(() => this.successState());
  readonly deleteConfirmVisible = computed(() => this.deleteConfirmVisibleState());
  readonly pendingDeletion = computed(() => this.pendingDeletionState());
  readonly photoUrls = computed(() => this.photoUrlsState());

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.revokePhotoUrls(this.photoUrlsState());
    });
  }

  // Charge la liste initiale des utilisateurs.
  loadUsers(): void {
    this.fetchUsers();
  }

  // Met a jour la recherche puis recharge la liste.
  setSearch(value: string): void {
    this.searchState.set(value);
    this.fetchUsers();
  }

  // Met a jour le filtre role puis recharge la liste.
  setRoleFilter(filter: AdminUserRoleFilter): void {
    this.roleFilterState.set(filter);
    this.fetchUsers();
  }

  // Navigue vers la page detail d un utilisateur.
  openUserDetail(userId: number): void {
    this.router.navigate(['/admin/users', userId]);
  }

  // Navigue vers la page edit d un utilisateur.
  openUserEdit(userId: number): void {
    this.router.navigate(['/admin/users', userId, 'edit']);
  }

  // Ouvre la confirmation de suppression pour l utilisateur cible.
  openDeleteConfirm(user: AdminUserSummary): void {
    this.pendingDeletionState.set(user);
    this.deleteConfirmVisibleState.set(true);
    this.errorState.set(null);
  }

  // Ferme la confirmation de suppression.
  closeDeleteConfirm(): void {
    this.deleteConfirmVisibleState.set(false);
    this.pendingDeletionState.set(null);
    this.deletingState.set(false);
  }

  // Supprime l utilisateur selectionne puis recharge la liste.
  deleteUser(): void {
    const user = this.pendingDeletionState();

    if (!user) {
      return;
    }

    this.deletingState.set(true);
    this.errorState.set(null);

    this.service
      .deleteUser(user.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        this.deletingState.set(false);

        if (!result.data) {
          this.errorState.set(result.error ?? 'Impossible de supprimer cet utilisateur.');
          return;
        }

        this.closeDeleteConfirm();
        this.successState.set(result.data.message);
        this.fetchUsers();
      });
  }

  // Affiche un message de succes sur la page.
  showSuccess(message: string): void {
    this.successState.set(message);
  }

  // Efface le message de succes visible.
  clearSuccess(): void {
    this.successState.set(null);
  }

  // Recharge les donnees de liste a partir de l API.
  private fetchUsers(): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    const currentRole = this.roleFilterState();
    const queryRole: AdminUsersListQuery['role'] = currentRole === 'all' ? null : currentRole;

    this.service
      .getUsers({
        search: this.searchState(),
        role: queryRole
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((response) => {
        this.usersState.set(response.users);
        this.statsState.set(response.stats);
        this.loadingState.set(false);
        this.loadUserPhotos(response.users);
      });
  }

  // Charge les photos visibles sous forme de Blob URL pour la liste admin.
  private loadUserPhotos(users: ReadonlyArray<AdminUserSummary>): void {
    const photoRequests = users
      .filter((user) => !!user.photoPath)
      .map((user) =>
        this.service.getUserPhotoUrl(user.id).pipe(
          map((photoUrl) => [user.id, photoUrl] as const),
          catchError(() => of([user.id, null] as const))
        )
      );

    if (!photoRequests.length) {
      this.revokeAndReplacePhotoUrls({});
      return;
    }

    forkJoin(photoRequests)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((entries) => {
        this.revokeAndReplacePhotoUrls(Object.fromEntries(entries));
      });
  }

  // Revoque les anciennes Blob URLs avant d enregistrer le nouvel etat.
  private revokeAndReplacePhotoUrls(
    nextPhotoUrls: Readonly<Record<number, string | null>>
  ): void {
    this.revokePhotoUrls(this.photoUrlsState());
    this.photoUrlsState.set(nextPhotoUrls);
  }

  // Revoque chaque Blob URL encore presente en memoire.
  private revokePhotoUrls(photoUrls: Readonly<Record<number, string | null>>): void {
    Object.values(photoUrls).forEach((photoUrl) => {
      if (photoUrl) {
        URL.revokeObjectURL(photoUrl);
      }
    });
  }
}
