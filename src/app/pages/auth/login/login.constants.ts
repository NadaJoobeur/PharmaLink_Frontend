import { UserRole } from './login.model';

export const AUTH_LOGIN_API_PATH = '/api/auth/login';
export const ADMIN_LOGIN_API_PATH = '/api/admin/login';
export const AUTH_LOGIN_ROUTE = '/auth/login';
export const AUTH_LOGIN_OTP_ROUTE = '/auth/login-otp';

export const LOGIN_INVALID_CREDENTIALS_ERROR = 'Email ou mot de passe incorrect';
export const LOGIN_UNAVAILABLE_ERROR = 'Le service de connexion est indisponible. Veuillez réessayer.';
export const LOGIN_TEMP_TOKEN_MISSING_ERROR = 'Réponse de connexion invalide : tempToken manquant';

export const ROLE_ROUTE_MAP: Readonly<Record<UserRole, string>> = {
  PATIENT: '/patient/dashboard',
  ADMIN: '/admin/dashboard',
  PHARMACIEN: '/pharmacy/dashboard',
  ASSISTANT: '/pharmacy/dashboard',
};
