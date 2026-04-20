import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, finalize, of, switchMap, tap } from 'rxjs';

import { AuthNavigationService } from '../../../../../core/auth/services/auth-navigation.service';
import { AuthService } from '../../../../../core/auth/services/auth.service';
import {
  PharmacyDocumentsCommand,
  PharmacyProfile,
  PharmacyProfileCommand,
} from '../../../../../core/pharmacy/profile/models/pharmacy-profile.model';
import { PharmacyProfileService } from '../../../../../core/pharmacy/profile/services/pharmacy-profile.service';

@Injectable()
export class PharmacyOnboardingFacade {
  private readonly pharmacyProfileService = inject(PharmacyProfileService);
  private readonly authService = inject(AuthService);
  private readonly authNavigationService = inject(AuthNavigationService);
  private readonly destroyRef = inject(DestroyRef);

  readonly settings = signal<PharmacyProfile | null>(null);
  readonly isLoading = signal(false);
  readonly isSubmitting = signal(false);
  readonly error = signal<string | null>(null);

  load(): void {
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
      .subscribe((profile) => {
        if (profile) {
          this.settings.set(profile);
        }
      });
  }

  submit(
    profile: PharmacyProfileCommand,
    documents: PharmacyDocumentsCommand
  ): void {
    this.isSubmitting.set(true);
    this.error.set(null);

    this.pharmacyProfileService
      .completeOnboarding(profile, documents)
      .pipe(
        tap((updatedProfile) => this.settings.set(updatedProfile)),
        switchMap(() => this.authService.reloadCurrentUser()),
        tap((user) => {
          if (user) {
            this.authNavigationService.navigateAfterLogin(user);
          }
        }),
        takeUntilDestroyed(this.destroyRef),
        catchError((error: unknown) => {
          this.error.set(this.resolveErrorMessage(error));
          return of(null);
        }),
        finalize(() => this.isSubmitting.set(false))
      )
      .subscribe();
  }

  private resolveErrorMessage(error: unknown): string {
    if (error instanceof Error && error.message.trim().length > 0) {
      return error.message;
    }

    return 'Impossible de finaliser la completion de la pharmacie.';
  }
}
