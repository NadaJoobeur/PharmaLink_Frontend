import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, finalize, of } from 'rxjs';

import { AuthService } from '../../../../core/auth/services/auth.service';
import {
  ChangePasswordCommand,
  StaffProfile,
  UpdateStaffProfileCommand,
} from '../../../../core/staffProfile/models/staff-profile.model';
import { StaffProfileService } from '../../../../core/staffProfile/services/staff-profile.service';

// Gere l etat local et les actions metier de la page de profil staff.
@Injectable()
export class StaffProfileFacade {
  private readonly staffProfileService = inject(StaffProfileService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  readonly profile = signal<StaffProfile | null>(null);
  readonly isLoading = signal<boolean>(false);
  readonly isSavingProfile = signal<boolean>(false);
  readonly isChangingPassword = signal<boolean>(false);
  readonly isUploadingPhoto = signal<boolean>(false);
  readonly loadError = signal<string | null>(null);
  readonly profileError = signal<string | null>(null);
  readonly passwordError = signal<string | null>(null);
  readonly photoError = signal<string | null>(null);
  readonly profileSaveSuccess = signal<boolean>(false);
  readonly passwordSaveSuccess = signal<boolean>(false);
  readonly photoUploadSuccess = signal<boolean>(false);

  readonly pageSubtitle = computed(
    () => 'Consultez et mettez a jour vos informations personnelles.'
  );

  // Charge le profil personnel du membre du staff connecte.
  load(): void {
    this.isLoading.set(true);
    this.loadError.set(null);

    this.staffProfileService
      .getProfile()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((error: unknown) => {
          this.loadError.set(this.resolveErrorMessage(error));
          return of(null);
        }),
        finalize(() => {
          this.isLoading.set(false);
        })
      )
      .subscribe((profile) => {
        if (!profile) {
          return;
        }

        this.profile.set(profile);
      });
  }

  // Enregistre les nouvelles informations personnelles du membre du staff.
  saveProfile(command: UpdateStaffProfileCommand): void {
    this.isSavingProfile.set(true);
    this.profileError.set(null);
    this.profileSaveSuccess.set(false);

    this.staffProfileService
      .updateProfile(command)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((error: unknown) => {
          this.profileError.set(this.resolveErrorMessage(error));
          return of(null);
        }),
        finalize(() => {
          this.isSavingProfile.set(false);
        })
      )
      .subscribe((profile) => {
        if (!profile) {
          return;
        }

        this.profile.set(profile);
        this.authService.refreshCurrentUser();
        this.profileSaveSuccess.set(true);
      });
  }

  // Envoie la demande de changement de mot de passe du membre du staff.
  changePassword(command: ChangePasswordCommand): void {
    this.isChangingPassword.set(true);
    this.passwordError.set(null);
    this.passwordSaveSuccess.set(false);

    this.staffProfileService
      .changePassword(command)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((error: unknown) => {
          this.passwordError.set(this.resolveErrorMessage(error));
          return of(null);
        }),
        finalize(() => {
          this.isChangingPassword.set(false);
        })
      )
      .subscribe((result) => {
        if (result === null) {
          return;
        }

        this.passwordSaveSuccess.set(true);
      });
  }

  // Envoie une nouvelle photo de profil puis rafraichit le contexte utilisateur.
  uploadPhoto(file: File): void {
    this.isUploadingPhoto.set(true);
    this.photoError.set(null);
    this.photoUploadSuccess.set(false);

    this.staffProfileService
      .uploadProfilePhoto(file)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((error: unknown) => {
          this.photoError.set(this.resolveErrorMessage(error));
          return of(null);
        }),
        finalize(() => {
          this.isUploadingPhoto.set(false);
        })
      )
      .subscribe((profile) => {
        if (!profile) {
          return;
        }

        this.profile.set(profile);
        this.authService.refreshCurrentUser();
        this.photoUploadSuccess.set(true);
      });
  }

  // Ferme le message de succes lie a la mise a jour du profil.
  dismissProfileSuccess(): void {
    this.profileSaveSuccess.set(false);
  }

  // Ferme le message de succes lie au changement de mot de passe.
  dismissPasswordSuccess(): void {
    this.passwordSaveSuccess.set(false);
  }

  // Ferme le message de succes lie a la mise a jour de la photo.
  dismissPhotoSuccess(): void {
    this.photoUploadSuccess.set(false);
  }

  // Convertit une erreur inconnue en message affichable dans l interface.
  private resolveErrorMessage(error: unknown): string {
    if (error instanceof Error && error.message.trim().length > 0) {
      return error.message;
    }

    return 'Impossible de traiter la demande.';
  }
}
