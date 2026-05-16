import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { catchError, of } from 'rxjs';

import { AdminUserDetail } from '../../../../../../core/admin/models/admin-user-detail.model';
import { UserManagementService } from '../../../../../../core/admin/services/user-management.service';

@Injectable()
export class AdminUserDetailFacade {
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly service = inject(UserManagementService);

  private readonly userState = signal<AdminUserDetail | null>(null);
  private readonly photoUrlState = signal<string | null>(null);
  private readonly loadingState = signal<boolean>(false);
  private readonly deletingState = signal<boolean>(false);
  private readonly errorState = signal<string | null>(null);
  private readonly successState = signal<string | null>(null);
  private readonly deleteConfirmVisibleState = signal<boolean>(false);

  readonly user = computed(() => this.userState());
  readonly photoUrl = computed(() => this.photoUrlState());
  readonly isLoading = computed(() => this.loadingState());
  readonly isDeleting = computed(() => this.deletingState());
  readonly error = computed(() => this.errorState());
  readonly success = computed(() => this.successState());
  readonly deleteConfirmVisible = computed(() => this.deleteConfirmVisibleState());

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.revokePhotoUrl(this.photoUrlState());
    });
  }

  loadUser(userId: number): void {
    this.loadingState.set(true);
    this.errorState.set(null);
    this.replacePhotoUrl(null);

    this.service
      .getUserDetail(userId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        this.loadingState.set(false);

        if (!result.data) {
          this.userState.set(null);
          this.errorState.set(result.error ?? 'Cet utilisateur est introuvable.');
          this.replacePhotoUrl(null);
          return;
        }

        this.userState.set(result.data);
        this.loadUserPhoto(result.data);
      });
  }

  navigateBack(): void {
    this.router.navigate(['/admin/users']);
  }

  navigateToEdit(userId: number): void {
    this.router.navigate(['/admin/users', userId, 'edit']);
  }

  openDeleteConfirm(): void {
    this.deleteConfirmVisibleState.set(true);
    this.errorState.set(null);
  }

  closeDeleteConfirm(): void {
    this.deleteConfirmVisibleState.set(false);
    this.deletingState.set(false);
  }

  deleteUser(userId: number): void {
    this.deletingState.set(true);
    this.errorState.set(null);

    this.service
      .deleteUser(userId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        this.deletingState.set(false);

        if (!result.data) {
          this.errorState.set(result.error ?? 'Impossible de supprimer cet utilisateur.');
          return;
        }

        this.router.navigate(['/admin/users'], {
          queryParams: { deleted: '1' }
        });
      });
  }

  showUpdatedSuccess(): void {
    this.successState.set('Utilisateur mis à jour avec succès.');
  }

  clearSuccess(): void {
    this.successState.set(null);
  }

  private loadUserPhoto(user: AdminUserDetail): void {
    if (!user.photoPath) {
      this.replacePhotoUrl(null);
      return;
    }

    this.service
      .getUserPhotoUrl(user.id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError(() => of(null))
      )
      .subscribe((photoUrl) => {
        this.replacePhotoUrl(photoUrl);
      });
  }

  private replacePhotoUrl(nextPhotoUrl: string | null): void {
    this.revokePhotoUrl(this.photoUrlState());
    this.photoUrlState.set(nextPhotoUrl);
  }

  private revokePhotoUrl(photoUrl: string | null): void {
    if (photoUrl) {
      URL.revokeObjectURL(photoUrl);
    }
  }
}

