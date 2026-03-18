import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthRecoveryShellComponent } from '../../../components/auth-recovery-shell/auth-recovery-shell.component';
import { ForgotPasswordFormComponent } from '../../../components/password-recovery/forgot-password-form/forgot-password-form.component';
import { ForgotPasswordSuccessComponent } from '../../../components/password-recovery/forgot-password-success/forgot-password-success.component';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [
    CommonModule,
    AuthRecoveryShellComponent,
    ForgotPasswordFormComponent,
    ForgotPasswordSuccessComponent,
  ],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss',
})
export class ForgotPasswordComponent {
  submitted = false;
  email = '';

  constructor(private router: Router) {}

  handleSubmitEmail(email: string): void {
    this.email = email;
    this.submitted = true;
  }

  handleResend(): void {
    this.submitted = false;
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}
