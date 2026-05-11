import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';

import { AdminUserDetail } from '../../../../../../core/admin/models/admin-user-detail.model';
import { AdminUserUpdatePayload } from '../../../../../../core/admin/models/admin-user-update.model';
import { AdminRoleChangePayload } from '../../../../../../core/admin/models/admin-role-change.model';
import { AdminUserPharmacyOption } from '../../../../../../core/admin/models/admin-user-pharmacy-option.model';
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
  private readonly pharmaciesState = signal<ReadonlyArray<AdminUserPharmacyOption>>([]);
  private readonly pharmaciesLoadingState = signal<boolean>(false);
  private readonly roleChangingState = signal<boolean>(false);
  private readonly roleChangeErrorState = signal<string | null>(null);

  readonly user = computed(() => this.userState());
  readonly isLoading = computed(() => this.loadingState());
  readonly isSaving = computed(() => this.savingState());
  readonly error = computed(() => this.errorState());
  readonly pharmacies = computed(() => this.pharmaciesState());
  readonly pharmaciesLoading = computed(() => this.pharmaciesLoadingState());
  readonly isRoleChanging = computed(() => this.roleChangingState());
  readonly roleChangeError = computed(() => this.roleChangeErrorState());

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
        // Pre-charge les pharmacies pour la modale de changement de role.
        this.loadPharmacies();
      });
  }

  // Charge la liste des pharmacies eligibles pour un changement de role.
  private loadPharmacies(): void {
    this.pharmaciesLoadingState.set(true);

    this.service
      .getEligiblePharmacyOptions('PHARMACIEN_EXISTING')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((pharmacies) => {
        this.pharmaciesLoadingState.set(false);
        this.pharmaciesState.set(pharmacies);
      });
  }

  // Applique un changement de role et met a jour l utilisateur en cas de succes.
  changeRole(userId: number, payload: AdminRoleChangePayload): void {
    this.roleChangingState.set(true);
    this.roleChangeErrorState.set(null);

    this.service
      .changeUserRole(userId, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        this.roleChangingState.set(false);

        if (!result.data) {
          this.roleChangeErrorState.set(
            result.error ?? 'Impossible de changer le role de cet utilisateur.'
          );
          return;
        }

        // Met a jour l utilisateur affiche avec les nouvelles donnees retournees par le backend.
        this.userState.set(result.data.utilisateur);
        this.roleChangeErrorState.set(null);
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
