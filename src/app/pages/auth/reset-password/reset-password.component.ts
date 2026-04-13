import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthRecoveryShellComponent } from '../../../components/auth-recovery-shell/auth-recovery-shell.component';
import { ResetPasswordFormComponent } from '../../../components/password-recovery/reset-password-form/reset-password-form.component';
import { ResetPasswordSuccessComponent } from '../../../components/password-recovery/reset-password-success/reset-password-success.component';
import { AuthService } from '../../../core/auth/services/auth.service';
import { PasswordFlowMode } from '../../../core/auth/models/password-flow.model';
import { ResetPasswordFacade } from './reset-password.facade';
import { ResetPasswordPayload } from './reset-password.model';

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
  providers: [ResetPasswordFacade],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResetPasswordComponent implements OnInit {
  readonly facade = inject(ResetPasswordFacade);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);

  mode: PasswordFlowMode = 'reset';
  activationTarget: ActivationTarget = 'pharmacien';

  private token = '';
  private activationSuccess = false;
  private activationError: string | null = null;
  private activationLoading = false;

  ngOnInit(): void {
    const path = this.route.routeConfig?.path ?? '';

    this.mode =
      path === 'activate' || path === 'assistants/activate'
        ? 'activation'
        : 'reset';

    this.activationTarget =
      path === 'assistants/activate' ? 'assistant' : 'pharmacien';

    const tokenFromQuery = this.route.snapshot.queryParamMap.get('token');
    const tokenFromPath = this.route.snapshot.paramMap.get('token');

    if (this.mode === 'activation') {
      this.token = (tokenFromQuery ?? '').trim();
      this.activationError = this.token
        ? null
        : 'Le lien est invalide ou incomplet.';
      return;
    }

    this.facade.initializeToken((tokenFromPath ?? tokenFromQuery)?.trim() ?? null);
  }

  get submitted(): boolean {
    return this.mode === 'activation'
      ? this.activationSuccess
      : this.facade.submitted();
  }

  get loading(): boolean {
    return this.mode === 'activation'
      ? this.activationLoading
      : this.facade.loading();
  }

  get errorMessage(): string | null {
    return this.mode === 'activation'
      ? this.activationError
      : this.facade.errorMessage();
  }

  get tokenError(): string | null {
    if (this.mode === 'activation') {
      return this.token ? null : this.activationError;
    }

    return this.facade.tokenError();
  }

  get canShowForm(): boolean {
    return this.mode === 'activation'
      ? !!this.token
      : this.facade.hasValidToken();
  }

  async handleSubmitPassword(payload: ResetPasswordPayload): Promise<void> {
    if (this.mode === 'activation') {
      this.handleActivation(payload);
      return;
    }

    await this.facade.submit(payload);
  }

  private handleActivation(payload: ResetPasswordPayload): void {
    this.activationError = null;

    if (!this.token) {
      this.activationError = 'Le lien est invalide ou incomplet.';
      return;
    }

    this.activationLoading = true;

    const request = {
      token: this.token,
      password: payload.newPassword,
    };

    const activation$ =
      this.activationTarget === 'assistant'
        ? this.authService.activateAssistant(request)
        : this.authService.activate(request);

    activation$.subscribe({
      next: () => {
        this.activationLoading = false;
        this.activationSuccess = true;
      },
      error: () => {
        this.activationLoading = false;
        this.activationError = "Impossible d'activer le compte avec ce lien.";
      },
    });
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}
