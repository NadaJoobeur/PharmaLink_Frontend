import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, finalize, of, switchMap, tap } from 'rxjs';

import { AuthNavigationService } from '../../../../core/auth/services/auth-navigation.service';
import { AuthService } from '../../../../core/auth/services/auth.service';
import { AuthStorageService } from '../../../../core/auth/services/auth-storage.service';
import {
  ChangeMyPasswordCommand,
  MyProfile,
  UpdateMyProfileCommand,
} from '../../../../core/myProfile/models/my-profile.model';
import { MyProfileService } from '../../../../core/myProfile/services/my-profile.service';

// Gere l etat local et les actions metier de la page de profil staff.
@Injectable()
export class StaffProfileFacade {
  private readonly myProfileService = inject(MyProfileService);
  private readonly authService = inject(AuthService);
  private readonly authStorage = inject(AuthStorageService);
  private readonly authNavigationService = inject(AuthNavigationService);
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

  readonly currentUser = this.authStorage.currentUser;
  readonly isForcedPasswordUpdate = computed(() => {
    const onboardingRoute = this.currentUser()?.onboardingRoute?.trim() ?? '';

    if (!onboardingRoute) {
      return false;
    }

    const normalizedOnboardingRoute = this.normalizeUrl(onboardingRoute);
    return (
      normalizedOnboardingRoute === '/pharmacy/staff-profile' ||
      normalizedOnboardingRoute.startsWith('/pharmacy/staff-profile/')
    );
  });
  readonly pageSubtitle = computed(() =>
    this.isForcedPasswordUpdate()
      ? 'Pour terminer votre premiere connexion, mettez a jour votre mot de passe temporaire.'
      : 'Consultez et mettez a jour vos informations personnelles.'
  );

  // Charge le profil personnel du membre du staff connecte.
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

  // Enregistre les nouvelles informations personnelles du membre du staff.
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

  // Envoie la demande de changement de mot de passe du membre du staff.
  changePassword(command: ChangeMyPasswordCommand): void {
    const shouldNavigateAfterChange = this.isForcedPasswordUpdate();

    this.isChangingPassword.set(true);
    this.passwordError.set(null);
    this.passwordSaveSuccess.set(false);

    this.myProfileService
      .changePassword(command)
      .pipe(
        switchMap(() => this.authService.reloadCurrentUser()),
        tap((user) => {
          if (shouldNavigateAfterChange && user) {
            this.authNavigationService.navigateAfterLogin(user);
          }
        }),
        takeUntilDestroyed(this.destroyRef),
        catchError((error: unknown) => {
          this.passwordError.set(this.resolveErrorMessage(error));
          return of(null);
        }),
        finalize(() => {
          this.isChangingPassword.set(false);
        })
      )
      .subscribe((user) => {
        if (user === null) {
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

  // Convertit une erreur inconnue en message affichable dans l interface.
  private resolveErrorMessage(error: unknown): string {
    if (error instanceof Error && error.message.trim().length > 0) {
      return error.message;
    }

    return 'Impossible de traiter la demande.';
  }

  private normalizeUrl(url: string): string {
    const pathOnly = url.split(/[?#]/)[0] || '/';

    if (pathOnly.length > 1 && pathOnly.endsWith('/')) {
      return pathOnly.slice(0, -1);
    }

    return pathOnly;
  }
}
