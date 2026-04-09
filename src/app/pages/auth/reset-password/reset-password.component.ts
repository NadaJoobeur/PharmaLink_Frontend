import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthRecoveryShellComponent } from '../../../components/auth-recovery-shell/auth-recovery-shell.component';
import { ResetPasswordFormComponent } from '../../../components/password-recovery/reset-password-form/reset-password-form.component';
import { ResetPasswordSuccessComponent } from '../../../components/password-recovery/reset-password-success/reset-password-success.component';
import { AuthService } from '../../../core/auth/services/auth.service';
import { PasswordFlowMode } from '../../../core/auth/models/password-flow.model';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [
    CommonModule,
    AuthRecoveryShellComponent,
    ResetPasswordFormComponent,
    ResetPasswordSuccessComponent,
  ],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.scss',
})
export class ResetPasswordComponent {
  success = false;
  token = '';
  mode: PasswordFlowMode = 'reset';
  error = '';
  loading = false;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService
  ) {
    this.mode = this.route.routeConfig?.path === 'activate' ? 'activation' : 'reset';
    this.token = this.mode === 'activation'
      ? this.route.snapshot.queryParamMap.get('token') || ''
      : this.route.snapshot.paramMap.get('token') || '';
  }

  // Cette méthode traite la soumission du mot de passe selon le mode courant de la page.
  handleSubmitPassword(password: string): void {
    this.error = '';

    if (!this.token) {
      this.error = 'Le lien est invalide ou incomplet.';
      return;
    }

    if (this.mode === 'activation') {
      this.loading = true;

      this.authService.activate({
        token: this.token,
        password
      }).subscribe({
        next: () => {
          this.loading = false;
          this.success = true;
        },
        error: () => {
          this.loading = false;
          this.error = "Impossible d'activer le compte avec ce lien.";
        }
      });

      return;
    }

    // Cette branche conserve temporairement le comportement actuel du scénario reset.
    this.success = true;
  }

  // Cette méthode redirige l'utilisateur vers l'écran de connexion.
  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}

