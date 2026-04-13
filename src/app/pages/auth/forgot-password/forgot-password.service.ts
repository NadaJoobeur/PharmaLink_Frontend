import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  FORGOT_PASSWORD_SUCCESS_MESSAGE,
} from './forgot-password.constants';
import {
  ForgotPasswordCommand,
  ForgotPasswordRequestDto,
  MessageResponseDto,
} from './forgot-password.model';
import { ForgotPasswordRepository } from './forgot-password.repository';

@Injectable({ providedIn: 'root' })
export class ForgotPasswordService {
  private readonly repository = inject(ForgotPasswordRepository);

  requestResetLink(command: ForgotPasswordCommand): Observable<string> {
    const request = this.toRequestDto(command);

    return this.repository
      .requestResetLink(request)
      .pipe(map((response: MessageResponseDto) => response.message || FORGOT_PASSWORD_SUCCESS_MESSAGE));
  }

  private toRequestDto(command: ForgotPasswordCommand): ForgotPasswordRequestDto {
    return {
      email: command.email.trim().toLowerCase(),
    };
  }
}
