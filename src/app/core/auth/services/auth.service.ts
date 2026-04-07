import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AdminLoginRequest } from '../../auth/models/admin-login-request.model';
import { TotpVerifyRequest } from '../../auth/models/totp-verify-request.model';
import { AdminLoginResponse } from '../../auth/models/admin-login-response.model';

export interface AdminTempLoginResponse {
  tempToken: string;
  firstLogin?: boolean;
  role?: string;
  token?: string;
  email?: string;
  nom?: string;
  prenom?: string;
}

export interface QrCodePayload {
  otpauthUrl: string;
  totpSecret: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private baseUrl = 'http://localhost:8080/api/admin';

  constructor(private http: HttpClient) {}

  login(request: AdminLoginRequest): Observable<AdminTempLoginResponse> {
    return this.http.post<AdminTempLoginResponse>(
      `${this.baseUrl}/login`,
      request
    );
  }

  verifyTotp(request: TotpVerifyRequest): Observable<AdminLoginResponse> {
    return this.http.post<AdminLoginResponse>(
      `${this.baseUrl}/verify-totp`,
      request
    );
  }

  getQrCode(tempToken: string): Observable<QrCodePayload> {
    return this.http.post<QrCodePayload>(
      `${this.baseUrl}/qr-code`,
      { tempToken }
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('admin');
    localStorage.removeItem('tempToken');
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }
}
