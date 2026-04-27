import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, finalize, of } from 'rxjs';

import { AuthService } from '../../../../core/auth/services/auth.service';
import {
  ChangeMyPasswordCommand,
  MyProfile,
  UpdateMyProfileCommand,
} from '../../../../core/myProfile/models/my-profile.model';
import { MyProfileService } from '../../../../core/myProfile/services/my-profile.service';

// Gere l etat local et les actions metier de la page des parametres admin.
@Injectable()
export class AdminSettingsFacade {
  private readonly myProfileService = inject(MyProfileService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  readonly profile = signal<MyProfile | null>(null);
  readonly profilePhotoUrl = signal<string | null>(null);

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

  load(): void {
    this.isLoading.set(true);
    this.loadError.set(null);

    this.myProfileService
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
        this.loadProfilePhoto();
      });
  }

  saveProfile(command: UpdateMyProfileCommand): void {
    this.isSavingProfile.set(true);
    this.profileError.set(null);
    this.profileSaveSuccess.set(false);

    this.myProfileService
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

  changePassword(command: ChangeMyPasswordCommand): void {
    this.isChangingPassword.set(true);
    this.passwordError.set(null);
    this.passwordSaveSuccess.set(false);

    this.myProfileService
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

  uploadPhoto(file: File): void {
    this.isUploadingPhoto.set(true);
    this.photoError.set(null);
    this.photoUploadSuccess.set(false);

    this.myProfileService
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
        this.loadProfilePhoto();
        this.authService.refreshCurrentUser();
        this.photoUploadSuccess.set(true);
      });
  }

  dismissProfileSuccess(): void {
    this.profileSaveSuccess.set(false);
  }

  dismissPasswordSuccess(): void {
    this.passwordSaveSuccess.set(false);
  }

  dismissPhotoSuccess(): void {
    this.photoUploadSuccess.set(false);
  }

  private loadProfilePhoto(): void {
    this.myProfileService
      .getProfilePhoto()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError(() => of(null as string | null))
      )
      .subscribe((photoUrl: string | null) => {
        const previous = this.profilePhotoUrl();
        if (previous) {
          URL.revokeObjectURL(previous);
        }
        this.profilePhotoUrl.set(photoUrl);
      });
  }

  private resolveErrorMessage(error: unknown): string {
    if (error instanceof Error && error.message.trim().length > 0) {
      return error.message;
    }

    return 'Impossible de traiter la demande.';
  }
}