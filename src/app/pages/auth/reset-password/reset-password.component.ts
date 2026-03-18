import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthRecoveryShellComponent } from '../../../components/auth-recovery-shell/auth-recovery-shell.component';
import { ResetPasswordFormComponent } from '../../../components/password-recovery/reset-password-form/reset-password-form.component';
import { ResetPasswordSuccessComponent } from '../../../components/password-recovery/reset-password-success/reset-password-success.component';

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

  constructor(private router: Router, private route: ActivatedRoute) {
    this.token = this.route.snapshot.paramMap.get('token') || '';
  }

  handleSubmitPassword(): void {
    this.success = true;
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}
