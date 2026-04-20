import { AdminLoginResponse } from '../../../../core/auth/models/admin-login-response.model';

export type UserRole = 'PATIENT' | 'ADMIN' | 'PHARMACIEN' | 'ASSISTANT';

export type LoginStep = 1 | 2;

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface AuthLoginRequestDto {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface AdminLoginRequestDto {
  email: string;
  password: string;
}

export interface DirectLoginResponseDto {
  token: string;
  role: UserRole;
  nom: string;
  prenom: string;
  email: string;
  photoPath?: string | null;
  permissions?: string[];
  pharmacyId?: number | null;
  pharmacyName?: string | null;
  onboardingRoute?: string | null;
}

export interface AdminTempLoginResponseDto {
  tempToken: string;
  firstLogin?: boolean;
  role?: UserRole;
  token?: string;
  email?: string;
  nom?: string;
  prenom?: string;
  pharmacyId?: number | null;
  pharmacyName?: string | null;
}

export type LoginApiResponseDto = DirectLoginResponseDto | AdminTempLoginResponseDto;

export interface ApiErrorResponseDto {
  error?: string;
  status?: number;
  timestamp?: string;
  message?: string;
}

export interface DirectLoginResult {
  type: 'direct';
  response: DirectLoginResponseDto;
}

export interface AdminTotpLoginResult {
  type: 'admin-totp';
  response: AdminTempLoginResponseDto;
}

export type LoginResult = DirectLoginResult | AdminTotpLoginResult;

export type TotpSuccessPayload = AdminLoginResponse;
