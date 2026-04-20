import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';

import { AdminUserDetail } from '../../../../../../core/admin/models/admin-user-detail.model';
import { AdminUserUpdatePayload } from '../../../../../../core/admin/models/admin-user-update.model';
import { UserManagementService } from '../../../../../../core/admin/services/user-management.service';

@Injectable()
export class AdminUserEditFacade {
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly service = inject(UserManagementService);

  private readonly userState = signal<AdminUserDetail | null>(null);
  private readonly loadingState = signal<boolean>(false);
  private readonly savingState = signal<boolean>(false);
  private readonly errorState = signal<string | null>(null);

  readonly user = computed(() => this.userState());
  readonly isLoading = computed(() => this.loadingState());
  readonly isSaving = computed(() => this.savingState());
  readonly error = computed(() => this.errorState());

  loadUser(userId: number): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    this.service
      .getUserDetail(userId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        this.loadingState.set(false);

        if (!result.data) {
          this.userState.set(null);
          this.errorState.set(result.error ?? 'Cet utilisateur est introuvable.');
          return;
        }

        this.userState.set(result.data);
      });
  }

  saveUser(userId: number, payload: AdminUserUpdatePayload): void {
    this.savingState.set(true);
    this.errorState.set(null);

    this.service
      .updateUser(userId, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        this.savingState.set(false);

        if (!result.data) {
          this.errorState.set(result.error ?? 'Impossible de mettre a jour cet utilisateur.');
          return;
        }

        this.userState.set(result.data);
        this.router.navigate(['/admin/users', userId], {
          queryParams: { updated: '1' }
        });
      });
  }

  // Redirige vers la liste principale des utilisateurs.
  navigateBack(): void {
    this.router.navigate(['/admin/users']);
  }


}
