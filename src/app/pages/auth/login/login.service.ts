import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import {
  LOGIN_INVALID_CREDENTIALS_ERROR,
  LOGIN_UNAVAILABLE_ERROR,
} from './login.constants';
import {
  AdminLoginRequestDto,
  ApiErrorResponseDto,
  AuthLoginRequestDto,
  DirectLoginResponseDto,
  LoginApiResponseDto,
  LoginCredentials,
  LoginResult,
} from './login.model';
import { LoginRepository } from './login.repository';

@Injectable({ providedIn: 'root' })
export class LoginService {
  private readonly repository = inject(LoginRepository);

  login(credentials: LoginCredentials): Observable<LoginResult> {
    const authRequest = this.toAuthRequest(credentials);
    const adminRequest = this.toAdminRequest(credentials);

    return this.repository.login(authRequest).pipe(
      map((response) => this.mapLoginResponse(response)),
      catchError((error: unknown) => this.tryAdminFallback(error, adminRequest))
    );
  }

  private tryAdminFallback(
    error: unknown,
    adminRequest: AdminLoginRequestDto
  ): Observable<LoginResult> {
    if (!this.shouldFallbackToAdminLogin(error)) {
      return throwError(() => new Error(this.resolveErrorMessage(error)));
    }

    return this.repository.loginAsAdmin(adminRequest).pipe(
      map((response) => ({ type: 'admin-totp', response } as const)),
      catchError((adminError: unknown) =>
        throwError(() => new Error(this.resolveErrorMessage(adminError)))
      )
    );
  }

  private mapLoginResponse(response: LoginApiResponseDto): LoginResult {
    if ('tempToken' in response && !!response.tempToken) {
      return {
        type: 'admin-totp',
        response,
      };
    }

    if (!this.isDirectLoginResponse(response)) {
      throw new Error(LOGIN_INVALID_CREDENTIALS_ERROR);
    }

    return {
      type: 'direct',
      response,
    };
  }

  private isDirectLoginResponse(
    response: LoginApiResponseDto
  ): response is DirectLoginResponseDto {
    return (
      'token' in response &&
      typeof response.token === 'string' &&
      response.token.length > 0 &&
      'role' in response &&
      typeof response.role === 'string'
    );
  }

  private toAuthRequest(credentials: LoginCredentials): AuthLoginRequestDto {
    return {
      email: credentials.email.trim(),
      password: credentials.password,
      rememberMe: credentials.rememberMe,
    };
  }

  private toAdminRequest(credentials: LoginCredentials): AdminLoginRequestDto {
    return {
      email: credentials.email.trim(),
      password: credentials.password,
    };
  }

  private shouldFallbackToAdminLogin(error: unknown): boolean {
    if (!(error instanceof HttpErrorResponse)) {
      return false;
    }

    return error.status === 401 || error.status === 403;
  }

  private resolveErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return LOGIN_UNAVAILABLE_ERROR;
      }

      const payload = error.error as ApiErrorResponseDto | string | null;

      if (typeof payload === 'string' && payload.trim().length > 0) {
        return payload;
      }

      if (payload && typeof payload === 'object' && payload.message?.trim()) {
        return payload.message;
      }

      return LOGIN_INVALID_CREDENTIALS_ERROR;
    }

    if (error instanceof Error && error.message.trim().length > 0) {
      return error.message;
    }

    return LOGIN_INVALID_CREDENTIALS_ERROR;
  }
}
