import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  FORGOT_PASSWORD_FALLBACK_ERROR,
  FORGOT_PASSWORD_SUCCESS_MESSAGE,
} from './forgot-password.constants';
import {
  ForgotPasswordAsyncStatus,
} from './forgot-password.model';
import { ForgotPasswordService } from './forgot-password.service';

@Injectable()
export class ForgotPasswordFacade {
  private readonly forgotPasswordService = inject(ForgotPasswordService);

  readonly status = signal<ForgotPasswordAsyncStatus>('idle');
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string>(FORGOT_PASSWORD_SUCCESS_MESSAGE);
  readonly submittedEmail = signal('');

  readonly loading = computed(() => this.status() === 'loading');
  readonly submitted = computed(() => this.status() === 'success');

  async submit(email: string): Promise<void> {
    this.status.set('loading');
    this.errorMessage.set(null);

    try {
      const message = await firstValueFrom(this.forgotPasswordService.requestResetLink({ email }));
      this.submittedEmail.set(email.trim().toLowerCase());
      this.successMessage.set(message || FORGOT_PASSWORD_SUCCESS_MESSAGE);
      this.status.set('success');
    } catch (error: unknown) {
      this.errorMessage.set(this.resolveErrorMessage(error));
      this.status.set('error');
    }
  }

  async resendLastEmail(): Promise<void> {
    const email = this.submittedEmail();

    if (!email) {
      this.status.set('idle');
      return;
    }

    await this.submit(email);
  }

  resetToForm(): void {
    this.status.set('idle');
    this.errorMessage.set(null);
  }

  private resolveErrorMessage(error: unknown): string {
    if (error instanceof Error && error.message.trim().length > 0) {
      return error.message;
    }

    return FORGOT_PASSWORD_FALLBACK_ERROR;
  }
}
