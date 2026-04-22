import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AUTH_LOGIN_ROUTE } from '../login/login.constants';
import { TotpSuccessPayload } from '../login/login.model';
import { CurrentUser } from '../../../../core/auth/models/current-user.model';
import { AuthNavigationService } from '../../../../core/auth/services/auth-navigation.service';
import { AuthStorageService } from '../../../../core/auth/services/auth-storage.service';
import { AuthService } from '../../../../core/auth/services/auth.service';
import { Router } from '@angular/router';

@Injectable()
export class LoginOtpFacade {
  private readonly router = inject(Router);
  private readonly authStorage = inject(AuthStorageService);
  private readonly authNavigation = inject(AuthNavigationService);
  private readonly authService = inject(AuthService);

  readonly tempToken = signal<string | null>(null);

  initializeOtpPage(): void {
    const storedToken = localStorage.getItem('tempToken');

    if (!storedToken) {
      this.router.navigate([AUTH_LOGIN_ROUTE]);
      return;
    }

    this.tempToken.set(storedToken);
  }

  async handleTotpSuccess(response: TotpSuccessPayload): Promise<void> {
    this.authStorage.setToken(response.token);

    const fallbackUser: CurrentUser = {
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

    this.authStorage.setCurrentUser(fallbackUser);

    const currentUser =
      (await firstValueFrom(this.authService.reloadCurrentUser())) ?? fallbackUser;

    localStorage.setItem(
      'admin',
      JSON.stringify({
        email: currentUser.email,
        nom: currentUser.nom,
        prenom: currentUser.prenom,
        role: currentUser.role,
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
