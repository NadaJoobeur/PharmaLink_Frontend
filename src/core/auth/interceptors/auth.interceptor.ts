import { HttpInterceptorFn, HttpStatusCode } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { AuthStorageService } from '../services/auth-storage.service';

const PUBLIC_ENDPOINTS = [
  'http://localhost:8080/api/pharmacie/register',
  'http://localhost:8080/api/auth/patient/register',
  'http://localhost:8080/api/auth/activate',
  'http://localhost:8080/api/auth/assistants/activate',
  'http://localhost:8080/api/admin/verify-totp',
  'http://localhost:8080/api/admin/qr-code',
  'http://localhost:8080/api/auth/login',
];

// Ajoute le JWT sur chaque requete protegee et traite les reponses 401 (token expire).
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authStorage = inject(AuthStorageService);
  const router      = inject(Router);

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
