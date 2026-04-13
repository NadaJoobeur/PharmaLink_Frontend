import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthRecoveryShellComponent } from '../../../components/auth-recovery-shell/auth-recovery-shell.component';
import { ForgotPasswordFormComponent } from '../../../components/password-recovery/forgot-password-form/forgot-password-form.component';
import { ForgotPasswordSuccessComponent } from '../../../components/password-recovery/forgot-password-success/forgot-password-success.component';
import { ForgotPasswordFacade } from './forgot-password.facade';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [
    CommonModule,
    AuthRecoveryShellComponent,
    ForgotPasswordFormComponent,
    ForgotPasswordSuccessComponent,
  ],
  providers: [ForgotPasswordFacade],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPasswordComponent {
  readonly facade = inject(ForgotPasswordFacade);
  private readonly router = inject(Router);

  async handleSubmitEmail(email: string): Promise<void> {
    await this.facade.submit(email);
  }

  async handleResend(): Promise<void> {
    await this.facade.resendLastEmail();
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}
