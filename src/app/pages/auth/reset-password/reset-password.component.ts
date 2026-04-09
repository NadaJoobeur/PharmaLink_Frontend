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
import { ResetPasswordFacade } from './reset-password.facade';
import { ResetPasswordPayload } from './reset-password.model';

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

  ngOnInit(): void {
    const tokenFromQuery = this.route.snapshot.queryParamMap.get('token');
    const tokenFromPath = this.route.snapshot.paramMap.get('token');
    this.facade.initializeToken(tokenFromQuery ?? tokenFromPath);
  }

  async handleSubmitPassword(payload: ResetPasswordPayload): Promise<void> {
    await this.facade.submit(payload);
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}
