import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  ApiErrorResponseDto,
  ForgotPasswordRequestDto,
  MessageResponseDto,
} from './forgot-password.model';
import {
  FORGOT_PASSWORD_API_PATH,
  FORGOT_PASSWORD_FALLBACK_ERROR,
  FORGOT_PASSWORD_UNAVAILABLE_ERROR,
} from './forgot-password.constants';

@Injectable({ providedIn: 'root' })
export class ForgotPasswordRepository {
  private readonly http = inject(HttpClient);

  requestResetLink(request: ForgotPasswordRequestDto): Observable<MessageResponseDto> {
    return this.http
      .post<MessageResponseDto>(`${environment.apiBaseUrl}${FORGOT_PASSWORD_API_PATH}`, request)
      .pipe(catchError((error: HttpErrorResponse) => throwError(() => new Error(this.toErrorMessage(error)))));
  }

  private toErrorMessage(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return FORGOT_PASSWORD_UNAVAILABLE_ERROR;
    }

    const backendError = error.error as ApiErrorResponseDto | null;

    if (backendError?.message && backendError.message.trim().length > 0) {
      return backendError.message;
    }

    if (typeof error.error === 'string' && error.error.trim().length > 0) {
      return error.error;
    }

    return FORGOT_PASSWORD_FALLBACK_ERROR;
  }
}
