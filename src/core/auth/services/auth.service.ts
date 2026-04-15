import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, finalize, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdminLoginRequest } from '../models/admin-login-request.model';
import { TotpVerifyRequest } from '../models/totp-verify-request.model';
import { AdminLoginResponse } from '../models/admin-login-response.model';
import { ActivationRequest } from '../models/activation-request.model';
import { ActivationResponse } from '../models/activation-response.model';
import { CurrentUser } from '../models/current-user.model';
import { AuthStorageService } from './auth-storage.service';

export interface AdminTempLoginResponse {
  tempToken: string;
  firstLogin?: boolean;
  role?: string;
  token?: string;
  email?: string;
  nom?: string;
  prenom?: string;
  permissions?: string[];
  pharmacyId?: number | null;
  pharmacyName?: string | null;
}

export interface QrCodePayload {
  otpauthUrl: string;
  totpSecret: string;
}

interface MessageResponse {
  message: string;
}

@Injectable({ providedIn: 'root' })
// Centralise les appels auth et le rafraichissement du contexte utilisateur.
export class AuthService {
  private readonly adminBaseUrl = `${environment.apiBaseUrl}/api/admin`;
  private readonly authBaseUrl = `${environment.apiBaseUrl}/api/auth`;

  constructor(
    private http: HttpClient,
    private authStorage: AuthStorageService
  ) {}

  // Envoie la requete de login standard.
  login(request: AdminLoginRequest): Observable<AdminTempLoginResponse> {
    return this.http.post<AdminTempLoginResponse>(
      `${this.authBaseUrl}/login`,
      request
    );
  }

  // Verifie le code TOTP admin.
  verifyTotp(request: TotpVerifyRequest): Observable<AdminLoginResponse> {
    return this.http.post<AdminLoginResponse>(
      `${this.adminBaseUrl}/verify-totp`,
      request
    );
  }

  // Charge le QR code pour la configuration TOTP.
  getQrCode(tempToken: string): Observable<QrCodePayload> {
    return this.http.post<QrCodePayload>(
      `${this.adminBaseUrl}/qr-code`,
      { tempToken }
    );
  }

  // Active le compte pharmacien.
  activate(request: ActivationRequest): Observable<ActivationResponse> {
    return this.http.post<ActivationResponse>(
      `${this.authBaseUrl}/activate`,
      request
    );
  }

  // Active le compte assistant.
  activateAssistant(request: ActivationRequest): Observable<ActivationResponse> {
    return this.http.post<ActivationResponse>(
      `${this.authBaseUrl}/assistants/activate`,
      request
    );
  }

  // Recharge le contexte utilisateur courant depuis le backend.
  refreshCurrentUser(): void {
    if (!this.authStorage.getToken()) {
      return;
    }

    this.http
      .get<CurrentUser>(`${this.authBaseUrl}/me`)
      .pipe(
        tap((user) => {
          this.authStorage.setCurrentUser(user);
        }),
        catchError(() => of(null))
      )
      .subscribe();
  }

  // Informe le backend puis vide le stockage local.
  logout(): void {
    this.http
      .post<MessageResponse>(`${this.authBaseUrl}/logout`, {})
      .pipe(
        catchError(() => of(null)),
        finalize(() => {
          this.authStorage.clearAuth();
        })
      )
      .subscribe();
  }

  // Indique si un token est present.
  isLoggedIn(): boolean {
    return !!this.authStorage.getToken();
  }
}
