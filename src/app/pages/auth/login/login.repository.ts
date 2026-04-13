import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  AdminLoginRequestDto,
  AdminTempLoginResponseDto,
  AuthLoginRequestDto,
  LoginApiResponseDto,
} from './login.model';
import { ADMIN_LOGIN_API_PATH, AUTH_LOGIN_API_PATH } from './login.constants';

@Injectable({ providedIn: 'root' })
export class LoginRepository {
  private readonly http = inject(HttpClient);

  login(request: AuthLoginRequestDto): Observable<LoginApiResponseDto> {
    return this.http.post<LoginApiResponseDto>(
      `${environment.apiBaseUrl}${AUTH_LOGIN_API_PATH}`,
      request
    );
  }

  loginAsAdmin(request: AdminLoginRequestDto): Observable<AdminTempLoginResponseDto> {
    return this.http.post<AdminTempLoginResponseDto>(
      `${environment.apiBaseUrl}${ADMIN_LOGIN_API_PATH}`,
      request
    );
  }
}
