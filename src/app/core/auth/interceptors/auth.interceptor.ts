import { HttpInterceptorFn } from '@angular/common/http';

const PUBLIC_ENDPOINTS = [
  'http://localhost:8080/api/pharmacie/register',
  'http://localhost:8080/api/auth/activate',
  //'http://localhost:8080/api/admin/login',
  'http://localhost:8080/api/admin/verify-totp',
  'http://localhost:8080/api/admin/qr-code',
  'http://localhost:8080/api/auth/login',
];

// Cette fonction évite d'ajouter le token final sur les routes publiques ou pré-authentification.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const isPublicRequest = PUBLIC_ENDPOINTS.some((url) => req.url.startsWith(url));

  if (isPublicRequest) {
    return next(req);
  }

  const token = localStorage.getItem('token');

  if (token) {
    const cloned = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });

    return next(cloned);
  }

  return next(req);
};
