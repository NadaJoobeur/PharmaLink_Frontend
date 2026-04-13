import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  ApiErrorResponseDto,
  MessageResponseDto,
  ResetPasswordRequestDto,
} from './reset-password.model';
import {
  RESET_PASSWORD_API_PATH,
  RESET_PASSWORD_FALLBACK_ERROR,
  RESET_PASSWORD_UNAVAILABLE_ERROR,
} from './reset-password.constants';

@Injectable({ providedIn: 'root' })
export class ResetPasswordRepository {
  private readonly http = inject(HttpClient);

  resetPassword(request: ResetPasswordRequestDto): Observable<MessageResponseDto> {
    return this.http
      .post<MessageResponseDto>(`${environment.apiBaseUrl}${RESET_PASSWORD_API_PATH}`, request)
      .pipe(catchError((error: HttpErrorResponse) => throwError(() => new Error(this.toErrorMessage(error)))));
  }

  private toErrorMessage(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return RESET_PASSWORD_UNAVAILABLE_ERROR;
    }

    const backendError = error.error as ApiErrorResponseDto | null;

    if (backendError?.message && backendError.message.trim().length > 0) {
      return backendError.message;
    }

    if (typeof error.error === 'string' && error.error.trim().length > 0) {
      return error.error;
    }

    return RESET_PASSWORD_FALLBACK_ERROR;
  }
}
