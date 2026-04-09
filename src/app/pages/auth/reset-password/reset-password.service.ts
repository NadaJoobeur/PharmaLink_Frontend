import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  RESET_PASSWORD_SUCCESS_MESSAGE,
} from './reset-password.constants';
import {
  MessageResponseDto,
  ResetPasswordCommand,
  ResetPasswordRequestDto,
} from './reset-password.model';
import { ResetPasswordRepository } from './reset-password.repository';

@Injectable({ providedIn: 'root' })
export class ResetPasswordService {
  private readonly repository = inject(ResetPasswordRepository);

  resetPassword(command: ResetPasswordCommand): Observable<string> {
    const request = this.toRequestDto(command);

    return this.repository
      .resetPassword(request)
      .pipe(map((response: MessageResponseDto) => response.message || RESET_PASSWORD_SUCCESS_MESSAGE));
  }

  private toRequestDto(command: ResetPasswordCommand): ResetPasswordRequestDto {
    return {
      token: command.token.trim(),
      newPassword: command.newPassword,
      confirmPassword: command.confirmPassword,
    };
  }
}
