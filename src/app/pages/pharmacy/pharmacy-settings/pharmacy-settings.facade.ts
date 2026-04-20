import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, finalize, of } from 'rxjs';

import { UserRole } from '../../../../core/auth/models/current-user.model';
import { AuthStorageService } from '../../../../core/auth/services/auth-storage.service';
import { AuthService } from '../../../../core/auth/services/auth.service';
import {
  PharmacyDocumentsCommand,
  PharmacyProfile,
  PharmacyProfileCommand,
} from '../../../../core/pharmacy/profile/models/pharmacy-profile.model';
import { PharmacyProfileService } from '../../../../core/pharmacy/profile/services/pharmacy-profile.service';

@Injectable()
export class PharmacySettingsFacade {
  private readonly pharmacyProfileService = inject(PharmacyProfileService);
  private readonly authStorage = inject(AuthStorageService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly currentUserRole = signal<UserRole | null>(
    this.authStorage.getCurrentUser()?.role ?? null
  );

  readonly settings = signal<PharmacyProfile | null>(null);
  readonly isLoading = signal<boolean>(false);
  readonly isSaving = signal<boolean>(false);
  readonly isUploadingDocuments = signal<boolean>(false);
  readonly saveSuccess = signal<boolean>(false);
  readonly documentUploadSuccess = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  readonly isReadOnly = computed(() => this.currentUserRole() === 'ASSISTANT');

  readonly pageSubtitle = computed(() =>
    this.isReadOnly()
      ? 'Informations de votre pharmacie en lecture seule'
      : 'Gerez les informations et les documents de votre pharmacie'
  );

  load(): void {
    if (this.isReadOnly()) {
      this.error.set('Cette page est reservee au pharmacien.');
      return;
    }

    this.isLoading.set(true);
    this.error.set(null);

    this.pharmacyProfileService
      .getProfile()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((error: unknown) => {
          this.error.set(this.resolveErrorMessage(error));
          return of(null);
        }),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe((settings) => {
        if (settings) {
          this.settings.set(settings);
        }
      });
  }

  save(payload: PharmacyProfileCommand): void {
    if (this.isReadOnly()) {
      return;
    }

    this.isSaving.set(true);
    this.saveSuccess.set(false);
    this.error.set(null);

    this.pharmacyProfileService
      .updateProfile(payload)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((error: unknown) => {
          this.error.set(this.resolveErrorMessage(error));
          return of(null);
        }),
        finalize(() => this.isSaving.set(false))
      )
      .subscribe((updatedSettings) => {
        if (updatedSettings) {
          this.settings.set(updatedSettings);
          this.authService.refreshCurrentUser();
          this.saveSuccess.set(true);
        }
      });
  }

  uploadDocuments(payload: PharmacyDocumentsCommand): void {
    if (this.isReadOnly()) {
      return;
    }

    this.isUploadingDocuments.set(true);
    this.documentUploadSuccess.set(false);
    this.error.set(null);

    this.pharmacyProfileService
      .uploadDocuments(payload)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((error: unknown) => {
          this.error.set(this.resolveErrorMessage(error));
          return of(null);
        }),
        finalize(() => this.isUploadingDocuments.set(false))
      )
      .subscribe((updatedSettings) => {
        if (updatedSettings) {
          this.settings.set(updatedSettings);
          this.authService.refreshCurrentUser();
          this.documentUploadSuccess.set(true);
        }
      });
  }

  dismissSuccess(): void {
    this.saveSuccess.set(false);
  }

  dismissDocumentSuccess(): void {
    this.documentUploadSuccess.set(false);
  }

  private resolveErrorMessage(error: unknown): string {
    if (error instanceof Error && error.message.trim().length > 0) {
      return error.message;
    }

    return 'Impossible de traiter la demande.';
  }
}
