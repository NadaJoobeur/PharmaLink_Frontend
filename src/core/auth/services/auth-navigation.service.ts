import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';

import { CurrentUser } from '../models/current-user.model';

// Centralise la redirection post-login selon le role et l onboarding.
@Injectable({ providedIn: 'root' })
export class AuthNavigationService {
  private readonly router = inject(Router);

  // Redirige l utilisateur vers son onboarding prioritaire ou sa dashboard.
  navigateAfterLogin(user: Pick<CurrentUser, 'role' | 'onboardingRoute'>): void {
    if (user.onboardingRoute && user.onboardingRoute.trim().length > 0) {
      this.router.navigateByUrl(user.onboardingRoute);
      return;
    }

    const defaultRoute = this.getDefaultRoute(user.role);
    this.router.navigateByUrl(defaultRoute);
  }

  // Retourne la route par defaut associee au role courant.
  private getDefaultRoute(role: CurrentUser['role']): string {
    switch (role) {
      case 'ADMIN':
        return '/admin/dashboard';
      case 'PATIENT':
        return '/patient/dashboard';
      case 'PHARMACIEN':
      case 'ASSISTANT':
        return '/pharmacy/dashboard';
      default:
        return '/auth/login';
    }
  }
}
