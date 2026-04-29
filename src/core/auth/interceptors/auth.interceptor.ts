import { HttpInterceptorFn } from '@angular/common/http';

const PUBLIC_ENDPOINTS = [
  'http://localhost:8080/api/pharmacie/register',
  'http://localhost:8080/api/auth/patient/register',
  'http://localhost:8080/api/auth/activate',
  'http://localhost:8080/api/auth/assistants/activate',
  'http://localhost:8080/api/admin/verify-totp',
  'http://localhost:8080/api/admin/qr-code',
  'http://localhost:8080/api/auth/login',
];

// N'ajoute pas le token sur les endpoints publics.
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
