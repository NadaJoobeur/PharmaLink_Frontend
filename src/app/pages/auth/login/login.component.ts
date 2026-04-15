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
// Cette classe gère l'écran de connexion.
// Elle orchestre la soumission du login, le stockage utilisateur et la redirection selon le rôle.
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

  // Cette méthode traite la réponse après un login classique.
  // Elle connecte directement les utilisateurs non admin, sinon prépare l'étape TOTP pour l'admin.
  onLoginSuccess(response: any): void {
    this.errorMessage = '';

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

  // Cette méthode finalise la connexion d’un administrateur après validation du code TOTP.
  // Elle sauvegarde le token, enregistre l’utilisateur et redirige vers le dashboard admin.
  // Cette methode finalise la connexion d'un administrateur apres validation du code TOTP.
onTotpSuccess(response: AdminLoginResponse): void {
  this.authStorage.setToken(response.token);

  const currentUser: CurrentUser = {
    email: response.email,
    nom: response.nom,
    prenom: response.prenom,
    role: 'ADMIN',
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


  // Cette méthode affiche le message d’erreur remonté depuis un enfant ou une action de login.
  onError(message: string): void {
    this.errorMessage = message;
  }

  // Cette méthode remet l’interface à l’état initial.
  // Elle efface le token temporaire et le message d’erreur.
  onBack(): void {
    this.step = 1;
    this.tempToken = '';
    this.errorMessage = '';
  }

  // Cette méthode construit puis sauvegarde l’utilisateur courant dans le stockage local.
  // Elle normalise aussi les valeurs manquantes avec des valeurs par défaut.
  // Cette methode construit puis sauvegarde l'utilisateur courant dans le stockage local.
  private storeCurrentUser(response: any): void {
    const currentUser: CurrentUser = {
      email: response.email ?? '',
      nom: response.nom ?? '',
      prenom: response.prenom ?? '',
      role: (response.role ?? 'PATIENT') as UserRole,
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


  // Cette méthode choisit la route selon le rôle de l’utilisateur connecté.
  // Si le rôle est inconnu, elle renvoie vers la page de login.
  private redirectByRole(role: string): void {
    const routes: Record<string, string> = {
      PATIENT: '/patient/dashboard',
      PHARMACIEN: '/pharmacy/dashboard',
      ASSISTANT: '/pharmacy/dashboard',
    };

    this.router.navigate([routes[role] ?? '/auth/login']);
  }

  // Cette méthode initialise la page de login au chargement du composant.
  ngOnInit(): void {
    this.facade.initializeLoginPage();
  }

  // Cette méthode envoie les identifiants au facade pour lancer le processus de connexion.
  async handleLoginSubmit(credentials: LoginCredentials): Promise<void> {
    await this.facade.submitLogin(credentials);
  }
}