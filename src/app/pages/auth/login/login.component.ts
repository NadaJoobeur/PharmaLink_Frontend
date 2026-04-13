import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { BrandingPanelComponent } from '../../../components/branding-panel/branding-panel.component';
import { LoginFormComponent } from '../../../components/login-form/login-form.component';
import { TotpFormComponent } from '../../../components/totp-form/totp-form.component';
import { AdminLoginResponse } from '../../../core/auth/models/admin-login-response.model';
import {
  AssistantPermissionCode,
  CurrentUser,
  UserRole
} from '../../../core/auth/models/current-user.model';
import { AuthStorageService } from '../../../core/auth/services/auth-storage.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    BrandingPanelComponent,
    LoginFormComponent,
    TotpFormComponent
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {

  step: 1 | 2 = 1;
  tempToken = '';
  errorMessage = '';

  constructor(
    private router: Router,
    private authStorage: AuthStorageService
  ) {
    const savedTempToken = localStorage.getItem('tempToken');
    if (savedTempToken) {
      this.tempToken = savedTempToken;
      this.step = 2;
    }
  }

  onLoginSuccess(response: any): void {
    this.errorMessage = '';

    // Utilisateur non admin -> connexion directe.
    if (response.role && response.role !== 'ADMIN') {
      this.authStorage.setToken(response.token);
      this.storeCurrentUser(response);
      this.redirectByRole(response.role);
      return;
    }

    if (!response.tempToken) {
      this.errorMessage = 'Réponse login invalide : tempToken manquant';
      return;
    }

    localStorage.setItem('tempToken', response.tempToken);

    if (response.firstLogin) {
      this.router.navigate(['/auth/setup-totp']);
      return;
    }

    this.tempToken = response.tempToken;
    this.step = 2;
  }

  onTotpSuccess(response: AdminLoginResponse): void {
    this.authStorage.setToken(response.token);

    const currentUser: CurrentUser = {
      email: response.email,
      nom: response.nom,
      prenom: response.prenom,
      role: 'ADMIN',
      permissions: [],
    };

    this.authStorage.setCurrentUser(currentUser);

    localStorage.setItem('admin', JSON.stringify({
      email: response.email,
      nom: response.nom,
      prenom: response.prenom,
      role: response.role
    }));

    localStorage.removeItem('tempToken');
    this.router.navigate(['/admin/dashboard']);
  }

  onError(message: string): void {
    this.errorMessage = message;
  }

  onBack(): void {
    this.step = 1;
    this.tempToken = '';
    this.errorMessage = '';
  }

  private storeCurrentUser(response: any): void {
    const currentUser: CurrentUser = {
      email: response.email ?? '',
      nom: response.nom ?? '',
      prenom: response.prenom ?? '',
      role: (response.role ?? 'PATIENT') as UserRole,
      permissions: ((response.permissions ?? []) as string[]) as AssistantPermissionCode[],
    };

    this.authStorage.setCurrentUser(currentUser);
  }

  private redirectByRole(role: string): void {
    const routes: Record<string, string> = {
      PATIENT: '/patient/dashboard',
      PHARMACIEN: '/pharmacy/dashboard',
      ASSISTANT: '/pharmacy/dashboard',
    };

    this.router.navigate([routes[role] ?? '/auth/login']);
  }
}
