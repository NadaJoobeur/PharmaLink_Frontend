import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthRecoveryShellComponent } from '../../../components/auth-recovery-shell/auth-recovery-shell.component';
import { ResetPasswordFormComponent } from '../../../components/password-recovery/reset-password-form/reset-password-form.component';
import { ResetPasswordSuccessComponent } from '../../../components/password-recovery/reset-password-success/reset-password-success.component';
import { AuthService } from '../../../core/auth/services/auth.service';
import { PasswordFlowMode } from '../../../core/auth/models/password-flow.model';

export type ActivationTarget = 'pharmacien' | 'assistant';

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
  activationTarget: ActivationTarget = 'pharmacien';

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService
  ) {
    const path = this.route.routeConfig?.path ?? '';

    this.mode = path === 'activate' || path === 'assistants/activate'
      ? 'activation'
      : 'reset';

    this.activationTarget = path === 'assistants/activate'
      ? 'assistant'
      : 'pharmacien';

    this.token = this.mode === 'activation'
      ? this.route.snapshot.queryParamMap.get('token') || ''
      : this.route.snapshot.paramMap.get('token') || '';
  }

  // Oriente vers le bon endpoint selon le type de compte.
  handleSubmitPassword(password: string): void {
    this.error = '';

    if (!this.token) {
      this.error = 'Le lien est invalide ou incomplet.';
      return;
    }

    if (this.mode === 'activation') {
      this.loading = true;

      const request = {
        token: this.token,
        password
      };

      const activation$ = this.activationTarget === 'assistant'
        ? this.authService.activateAssistant(request)
        : this.authService.activate(request);

      activation$.subscribe({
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

    this.success = true;
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}
