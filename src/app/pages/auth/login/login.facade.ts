import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  AUTH_LOGIN_OTP_ROUTE,
  LOGIN_TEMP_TOKEN_MISSING_ERROR,
  ROLE_ROUTE_MAP,
} from './login.constants';
import {
  LoginCredentials,
  LoginResult,
  UserRole,
} from './login.model';
import { LoginService } from './login.service';

@Injectable()
export class LoginFacade {
  private readonly loginService = inject(LoginService);
  private readonly router = inject(Router);

  readonly errorMessage = signal<string | null>(null);
  readonly loading = signal(false);

  initializeLoginPage(): void {
    localStorage.removeItem('tempToken');
    this.errorMessage.set(null);
  }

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

  private handleLoginResult(result: LoginResult): void {
    if (result.type === 'direct') {
      localStorage.setItem('token', result.response.token);
      localStorage.setItem(
        'user',
        JSON.stringify({
          email: result.response.email,
          nom: result.response.nom,
          prenom: result.response.prenom,
          role: result.response.role,
        })
      );

      this.navigateByRole(result.response.role);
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

  private navigateByRole(role: UserRole): void {
    this.router.navigate([ROLE_ROUTE_MAP[role] ?? '/auth/login']);
  }

  private resolveErrorMessage(error: unknown): string {
    if (error instanceof Error && error.message.trim().length > 0) {
      return error.message;
    }

    return 'Email ou mot de passe incorrect';
  }
}
