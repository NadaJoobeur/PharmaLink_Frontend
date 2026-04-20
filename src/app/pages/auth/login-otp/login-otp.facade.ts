import { Injectable, inject, signal } from '@angular/core';
import { AUTH_LOGIN_ROUTE } from '../login/login.constants';
import { TotpSuccessPayload } from '../login/login.model';
import { CurrentUser } from '../../../../core/auth/models/current-user.model';
import { AuthNavigationService } from '../../../../core/auth/services/auth-navigation.service';
import { AuthStorageService } from '../../../../core/auth/services/auth-storage.service';
import { Router } from '@angular/router';

@Injectable()
export class LoginOtpFacade {
  private readonly router = inject(Router);
  private readonly authStorage = inject(AuthStorageService);
  private readonly authNavigation = inject(AuthNavigationService);

  readonly tempToken = signal<string | null>(null);

  initializeOtpPage(): void {
    const storedToken = localStorage.getItem('tempToken');

    if (!storedToken) {
      this.router.navigate([AUTH_LOGIN_ROUTE]);
      return;
    }

    this.tempToken.set(storedToken);
  }

  handleTotpSuccess(response: TotpSuccessPayload): void {
    localStorage.setItem('token', response.token);

    const currentUser: CurrentUser = {
      email: response.email,
      nom: response.nom,
      prenom: response.prenom,
      role: 'ADMIN',
      photoPath: null,
      permissions: [],
      pharmacyId: null,
      pharmacyName: null,
      onboardingRoute: null,
    };

    this.authStorage.setCurrentUser(currentUser);

    localStorage.setItem(
      'admin',
      JSON.stringify({
        email: response.email,
        nom: response.nom,
        prenom: response.prenom,
        role: response.role,
      })
    );

    localStorage.removeItem('tempToken');
    this.authNavigation.navigateAfterLogin(currentUser);
  }

  backToLoginPage(): void {
    localStorage.removeItem('tempToken');
    this.router.navigate([AUTH_LOGIN_ROUTE]);
  }
}
