import { Injectable, inject } from '@angular/core';

import { AuthStorageService } from './auth-storage.service';

// Centralise la decision d acces quand un onboarding reste obligatoire.
@Injectable({ providedIn: 'root' })
export class OnboardingAccessService {
  private readonly authStorage = inject(AuthStorageService);

  // Retourne la route obligatoire si l utilisateur tente d acceder ailleurs.
  resolveRedirectUrl(currentUrl: string): string | null {
    const onboardingRoute =
      this.authStorage.getCurrentUser()?.onboardingRoute?.trim() ?? '';

    if (!onboardingRoute) {
      return null;
    }

    const normalizedCurrentUrl = this.normalizeUrl(currentUrl);
    const normalizedOnboardingRoute = this.normalizeUrl(onboardingRoute);

    if (
      normalizedCurrentUrl === normalizedOnboardingRoute ||
      normalizedCurrentUrl.startsWith(`${normalizedOnboardingRoute}/`)
    ) {
      return null;
    }

    return normalizedOnboardingRoute;
  }

  // Nettoie une route pour des comparaisons stables.
  private normalizeUrl(url: string): string {
    const pathOnly = url.split(/[?#]/)[0] || '/';

    if (pathOnly.length > 1 && pathOnly.endsWith('/')) {
      return pathOnly.slice(0, -1);
    }

    return pathOnly;
  }
}

