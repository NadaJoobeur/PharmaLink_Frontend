import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  RESET_PASSWORD_FALLBACK_ERROR,
  RESET_PASSWORD_SUCCESS_MESSAGE,
  RESET_PASSWORD_TOKEN_MISSING_ERROR,
} from './reset-password.constants';
import {
  ResetPasswordAsyncStatus,
  ResetPasswordPayload,
} from './reset-password.model';
import { ResetPasswordService } from './reset-password.service';

@Injectable()
export class ResetPasswordFacade {
  private readonly resetPasswordService = inject(ResetPasswordService);

  readonly status = signal<ResetPasswordAsyncStatus>('idle');
  readonly token = signal<string | null>(null);
  readonly tokenError = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string>(RESET_PASSWORD_SUCCESS_MESSAGE);

  readonly loading = computed(() => this.status() === 'loading');
  readonly submitted = computed(() => this.status() === 'success');
  readonly hasValidToken = computed(() => this.token() !== null);

  initializeToken(token: string | null): void {
    const normalizedToken = token?.trim() ?? '';

    if (!normalizedToken) {
      this.token.set(null);
      this.tokenError.set(RESET_PASSWORD_TOKEN_MISSING_ERROR);
      return;
    }

    this.token.set(normalizedToken);
    this.tokenError.set(null);
    this.errorMessage.set(null);
  }

  async submit(payload: ResetPasswordPayload): Promise<void> {
    const token = this.token();

    if (!token) {
      this.tokenError.set(RESET_PASSWORD_TOKEN_MISSING_ERROR);
      return;
    }

    this.status.set('loading');
    this.errorMessage.set(null);

    try {
      const message = await firstValueFrom(
        this.resetPasswordService.resetPassword({
          token,
          newPassword: payload.newPassword,
          confirmPassword: payload.confirmPassword,
        })
      );

      this.successMessage.set(message || RESET_PASSWORD_SUCCESS_MESSAGE);
      this.status.set('success');
    } catch (error: unknown) {
      this.errorMessage.set(this.resolveErrorMessage(error));
      this.status.set('error');
    }
  }

  private resolveErrorMessage(error: unknown): string {
    if (error instanceof Error && error.message.trim().length > 0) {
      return error.message;
    }

    return RESET_PASSWORD_FALLBACK_ERROR;
  }
}
