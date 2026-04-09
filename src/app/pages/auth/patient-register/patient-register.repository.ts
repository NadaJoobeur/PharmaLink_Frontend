import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  ApiErrorResponseDto,
  MessageResponseDto,
  PatientRegisterRequestDto,
} from './patient-register.model';
import {
  PATIENT_REGISTER_API_PATH,
  PATIENT_REGISTER_FALLBACK_ERROR,
} from './patient-register.constants';

@Injectable({ providedIn: 'root' })
export class PatientRegisterRepository {
  private readonly http = inject(HttpClient);

  register(request: PatientRegisterRequestDto): Observable<MessageResponseDto> {
    return this.http
      .post<MessageResponseDto>(`${environment.apiBaseUrl}${PATIENT_REGISTER_API_PATH}`, request)
      .pipe(catchError((error: HttpErrorResponse) => throwError(() => new Error(this.toErrorMessage(error)))));
  }

  private toErrorMessage(error: HttpErrorResponse): string {
    const backendError = error.error as ApiErrorResponseDto | null;

    if (backendError?.message && backendError.message.trim().length > 0) {
      return backendError.message;
    }

    if (typeof error.error === 'string' && error.error.trim().length > 0) {
      return error.error;
    }

    return PATIENT_REGISTER_FALLBACK_ERROR;
  }
}
