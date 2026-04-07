import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { BrandingPanelComponent } from '../../../components/branding-panel/branding-panel.component';
import { LoginFormComponent } from '../../../components/login-form/login-form.component';
import { TotpFormComponent } from '../../../components/totp-form/totp-form.component';
import { AdminLoginResponse } from '../../../core/auth/models/admin-login-response.model';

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
  tempToken: string = '';
  errorMessage: string = '';

  constructor(private router: Router) {
    // Check if tempToken exists (e.g., returning from setup-totp)
    const savedTempToken = localStorage.getItem('tempToken');
    if (savedTempToken) {
      this.tempToken = savedTempToken;
      this.step = 2;
    }
  }

  onLoginSuccess(response: any): void {
  this.errorMessage = '';

  // Cas 1: utilisateur non admin -> connexion directe sans TOTP
  if (response.role && response.role !== 'ADMIN') {
    localStorage.setItem('token', response.token);
    this.redirectByRole(response.role);
    return;
  }

  // Cas 2: admin -> on a forcément besoin du tempToken
  if (!response.tempToken) {
    this.errorMessage = 'Réponse login invalide : tempToken manquant';
    return;
  }

  localStorage.setItem('tempToken', response.tempToken);

  // Premier login admin -> afficher setup-totp
  if (response.firstLogin) {
    this.router.navigate(['/auth/setup-totp']);
    return;
  }

  // Admin déjà configuré -> afficher le formulaire TOTP
  this.tempToken = response.tempToken;
  this.step = 2;
}

  onTotpSuccess(response: AdminLoginResponse): void {
  localStorage.setItem('token', response.token);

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

  private redirectByRole(role: string): void {
    const routes: Record<string, string> = {
      'PATIENT':    '/patient/dashboard',
      'PHARMACIEN': '/pharmacien/dashboard',
      'ASSISTANT':  '/assistant/dashboard',
    };
    this.router.navigate([routes[role] ?? '/auth/login']);
  }
}