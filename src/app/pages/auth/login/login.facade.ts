import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  AUTH_LOGIN_OTP_ROUTE,
  LOGIN_TEMP_TOKEN_MISSING_ERROR,
} from './login.constants';
import {
  DirectLoginResponseDto,
  LoginCredentials,
  LoginResult,
} from './login.model';
import {
  AssistantPermissionCode,
  CurrentUser,
} from '../../../../core/auth/models/current-user.model';
import { AuthNavigationService } from '../../../../core/auth/services/auth-navigation.service';
import { AuthStorageService } from '../../../../core/auth/services/auth-storage.service';
import { LoginService } from './login.service';

@Injectable()
// Orchestre le login standard puis enregistre le contexte utilisateur du shell.
export class LoginFacade {
  private readonly loginService = inject(LoginService);
  private readonly router = inject(Router);
  private readonly authStorage = inject(AuthStorageService);
  private readonly authNavigation = inject(AuthNavigationService);

  readonly errorMessage = signal<string | null>(null);
  readonly loading = signal(false);

  // Reinitialise l etat local de la page de connexion.
  initializeLoginPage(): void {
    localStorage.removeItem('tempToken');
    this.errorMessage.set(null);
  }

  // Soumet les identifiants et traite la reponse du backend.
  async submitLogin(credentials: LoginCredentials): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set(null);

    try {
      const result = await firstValueFrom(this.loginService.login(credentials));
      this.handleLoginResult(result);
    } catch (error: unknown) {
      this.errorMessage.set(this.resolveErrorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  // Redirige selon le type de reponse recu apres authentification.
  private handleLoginResult(result: LoginResult): void {
    if (result.type === 'direct') {
      this.authStorage.setToken(result.response.token);
      const currentUser = this.storeCurrentUser(result.response);
      this.authNavigation.navigateAfterLogin(currentUser);
      return;
    }

    const tempToken = result.response.tempToken;

    if (!tempToken) {
      this.errorMessage.set(LOGIN_TEMP_TOKEN_MISSING_ERROR);
      return;
    }

    localStorage.setItem('tempToken', tempToken);

    if (result.response.firstLogin) {
      this.router.navigate(['/auth/setup-totp']);
      return;
    }

    this.router.navigate([AUTH_LOGIN_OTP_ROUTE]);
  }

  // Enregistre l utilisateur dans le format attendu par le shell.
  private storeCurrentUser(response: DirectLoginResponseDto): CurrentUser {
    const currentUser: CurrentUser = {
      email: response.email ?? '',
      nom: response.nom ?? '',
      prenom: response.prenom ?? '',
      role: response.role,
      photoPath:
        typeof response.photoPath === 'string' &&
        response.photoPath.trim().length > 0
          ? response.photoPath
          : null,
      permissions: Array.isArray(response.permissions)
        ? (response.permissions as AssistantPermissionCode[])
        : [],
      pharmacyId:
        typeof response.pharmacyId === 'number' ? response.pharmacyId : null,
      pharmacyName:
        typeof response.pharmacyName === 'string' &&
        response.pharmacyName.trim().length > 0
          ? response.pharmacyName
          : null,
      onboardingRoute:
        typeof response.onboardingRoute === 'string' &&
        response.onboardingRoute.trim().length > 0
          ? response.onboardingRoute
          : null,
    };

    this.authStorage.setCurrentUser(currentUser);
    return currentUser;
  }

  // Convertit une erreur inconnue en message lisible.
  private resolveErrorMessage(error: unknown): string {
    if (error instanceof Error && error.message.trim().length > 0) {
      return error.message;
    }

    return 'Email ou mot de passe incorrect';
  }
}
