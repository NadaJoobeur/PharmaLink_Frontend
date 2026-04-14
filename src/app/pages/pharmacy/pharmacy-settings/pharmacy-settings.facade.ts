import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, finalize, of, switchMap, timer } from 'rxjs';

import {
  PharmacySettings,
  PharmacySettingsPayload,
  UserRole,
} from '../../../../models/pharmacy-settings.model';
import { PharmacySettingsService } from '../../../../services/pharmacy-settings.service';

@Injectable()
export class PharmacySettingsFacade {
  private readonly pharmacySettingsService = inject(PharmacySettingsService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly currentUserRole = signal<UserRole>('pharmacien');

  readonly settings = signal<PharmacySettings | null>(null);
  readonly isLoading = signal<boolean>(false);
  readonly isSaving = signal<boolean>(false);
  readonly saveSuccess = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  
    
  readonly isReadOnly = computed(
    () => this.currentUserRole() === 'assistant',
  );

  readonly pageSubtitle = computed(() =>
    this.isReadOnly()
      ? 'Informations de votre pharmacie (lecture seule)'
      : 'Gérez les informations de votre pharmacie',
  );

  load(): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.pharmacySettingsService
      .getSettings()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError(() => {
          this.error.set(
            'Impossible de charger les informations de la pharmacie.',
          );
          return of(null);
        }),
        finalize(() => {
          this.isLoading.set(false);
        }),
      )
      .subscribe((settings) => {
        if (!settings) {
          return;
        }

        this.settings.set(settings);
      });
  }

  save(payload: PharmacySettingsPayload): void {
    if (this.isReadOnly()) {
      return;
    }

    this.isSaving.set(true);
    this.saveSuccess.set(false);
    this.error.set(null);

    this.pharmacySettingsService
      .updateSettings(payload)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError(() => {
          this.error.set(
            'Une erreur est survenue lors de l’enregistrement des modifications.',
          );
          return of(null);
        }),
        switchMap((updatedSettings) => {
          if (updatedSettings) {
            this.settings.set(updatedSettings);
            this.saveSuccess.set(true);
          }

          return timer(3000);
        }),
        finalize(() => {
          this.isSaving.set(false);
        }),
      )
      .subscribe(() => {
        this.saveSuccess.set(false);
      });
  }

  dismissSuccess(): void {
    this.saveSuccess.set(false);
  }

  setMockRole(role: UserRole): void {
    this.currentUserRole.set(role);
  }
  
}