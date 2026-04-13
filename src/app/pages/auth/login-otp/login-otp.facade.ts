import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AUTH_LOGIN_ROUTE } from '../login/login.constants';
import { TotpSuccessPayload } from '../login/login.model';

@Injectable()
export class LoginOtpFacade {
  private readonly router = inject(Router);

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
    this.router.navigate(['/admin/dashboard']);
  }

  backToLoginPage(): void {
    localStorage.removeItem('tempToken');
    this.router.navigate([AUTH_LOGIN_ROUTE]);
  }
}
