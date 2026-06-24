import { HttpInterceptorFn, HttpStatusCode } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthStorageService } from '../services/auth-storage.service';

const API_BASE = environment.apiBaseUrl;

const PUBLIC_ENDPOINTS = [
  `${API_BASE}/api/pharmacie/register`,
  `${API_BASE}/api/auth/patient/register`,
  `${API_BASE}/api/auth/activate`,
  `${API_BASE}/api/auth/assistants/activate`,
  `${API_BASE}/api/admin/verify-totp`,
  `${API_BASE}/api/admin/qr-code`,
  `${API_BASE}/api/auth/login`,
];

// Ajoute le JWT sur chaque requete protegee et traite les reponses 401 (token expire).
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authStorage = inject(AuthStorageService);
  const router = inject(Router);

  const isPublicRequest = PUBLIC_ENDPOINTS.some((url) => req.url.startsWith(url));

  if (isPublicRequest) {
    return next(req);
  }

  const token = authStorage.getToken();

  const authReq = token
    ? req.clone({ headers: req.headers.set('Authorization', `Bearer ${token}`) })
    : req;

  return next(authReq).pipe(
    catchError((error) => {
      // Token expire ou invalide -> nettoyer la session et rediriger vers login.
      if (error?.status === HttpStatusCode.Unauthorized) {
        authStorage.clearAuth();
        void router.navigate(['/auth/login']);
      }

      return throwError(() => error);
    })
  );
};