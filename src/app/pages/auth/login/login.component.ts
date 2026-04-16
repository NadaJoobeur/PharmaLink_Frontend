import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { BrandingPanelComponent } from '../../../components/branding-panel/branding-panel.component';
import { LoginFormComponent } from '../../../components/login-form/login-form.component';
import { AdminLoginResponse } from '../../../../core/auth/models/admin-login-response.model';
import {
  AssistantPermissionCode,
  CurrentUser,
  UserRole
} from '../../../../core/auth/models/current-user.model';
import { AuthStorageService } from '../../../../core/auth/services/auth-storage.service';
import { LoginFacade } from './login.facade';
import { LoginCredentials } from './login.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    BrandingPanelComponent,
    LoginFormComponent,
  ],
  providers: [LoginFacade],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
// Cette classe gere l ecran de connexion et la redirection selon le role.
export class LoginComponent implements OnInit {
  readonly facade = inject(LoginFacade);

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

  // Cette methode traite la reponse apres un login classique.
  onLoginSuccess(response: any): void {
    this.errorMessage = '';

    if (response.role && response.role !== 'ADMIN') {
      this.authStorage.setToken(response.token);
      this.storeCurrentUser(response);
      this.redirectByRole(response.role);
      return;
    }

    if (!response.tempToken) {
      this.errorMessage = 'Reponse login invalide : tempToken manquant';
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

  // Cette methode finalise la connexion d un administrateur apres validation du code TOTP.
  onTotpSuccess(response: AdminLoginResponse): void {
    this.authStorage.setToken(response.token);

    const currentUser: CurrentUser = {
      email: response.email,
      nom: response.nom,
      prenom: response.prenom,
      role: 'ADMIN',
      photoPath: null,
      permissions: [],
      pharmacyId: null,
      pharmacyName: null,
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

  // Cette methode affiche le message d erreur remonte depuis un enfant ou une action de login.
  onError(message: string): void {
    this.errorMessage = message;
  }

  // Cette methode remet l interface a l etat initial.
  onBack(): void {
    this.step = 1;
    this.tempToken = '';
    this.errorMessage = '';
  }

  // Cette methode construit puis sauvegarde l utilisateur courant dans le stockage local.
  private storeCurrentUser(response: any): void {
    const currentUser: CurrentUser = {
      email: response.email ?? '',
      nom: response.nom ?? '',
      prenom: response.prenom ?? '',
      role: (response.role ?? 'PATIENT') as UserRole,
      photoPath:
        typeof response.photoPath === 'string' &&
        response.photoPath.trim().length > 0
          ? response.photoPath
          : null,
      permissions: ((response.permissions ?? []) as string[]) as AssistantPermissionCode[],
      pharmacyId:
        typeof response.pharmacyId === 'number' ? response.pharmacyId : null,
      pharmacyName:
        typeof response.pharmacyName === 'string' &&
        response.pharmacyName.trim().length > 0
          ? response.pharmacyName
          : null,
    };

    this.authStorage.setCurrentUser(currentUser);
  }

  // Cette methode choisit la route selon le role de l utilisateur connecte.
  private redirectByRole(role: string): void {
    const routes: Record<string, string> = {
      PATIENT: '/patient/dashboard',
      PHARMACIEN: '/pharmacy/dashboard',
      ASSISTANT: '/pharmacy/dashboard',
    };

    this.router.navigate([routes[role] ?? '/auth/login']);
  }

  // Cette methode initialise la page de login au chargement du composant.
  ngOnInit(): void {
    this.facade.initializeLoginPage();
  }

  // Cette methode envoie les identifiants au facade pour lancer le processus de connexion.
  async handleLoginSubmit(credentials: LoginCredentials): Promise<void> {
    await this.facade.submitLogin(credentials);
  }
}
