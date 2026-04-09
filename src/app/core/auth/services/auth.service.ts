import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AdminLoginRequest } from '../../auth/models/admin-login-request.model';
import { TotpVerifyRequest } from '../../auth/models/totp-verify-request.model';
import { AdminLoginResponse } from '../../auth/models/admin-login-response.model';
import { ActivationRequest } from '../models/activation-request.model';
import { ActivationResponse } from '../models/activation-response.model';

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
    private readonly adminBaseUrl = 'http://localhost:8080/api/admin';
    private readonly authBaseUrl = 'http://localhost:8080/api/auth';


  constructor(private http: HttpClient) {}

  login(request: AdminLoginRequest): Observable<AdminTempLoginResponse> {
    return this.http.post<AdminTempLoginResponse>(
      `${this.authBaseUrl}/login`,
      request
    );
  }

  verifyTotp(request: TotpVerifyRequest): Observable<AdminLoginResponse> {
    return this.http.post<AdminLoginResponse>(
      `${this.adminBaseUrl}/verify-totp`,
      request
    );
  }

  getQrCode(tempToken: string): Observable<QrCodePayload> {
    return this.http.post<QrCodePayload>(
      `${this.adminBaseUrl}/qr-code`,
      { tempToken }
    );
  }
    // Cette méthode active le compte pharmacien à partir du token reçu par email.
  activate(request: ActivationRequest): Observable<ActivationResponse> {
    return this.http.post<ActivationResponse>(
      `${this.authBaseUrl}/activate`,
      request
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
