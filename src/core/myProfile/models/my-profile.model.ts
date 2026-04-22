import { UserRole } from '../../auth/models/current-user.model';

// Centralise les modeles frontend et backend du profil personnel utilisateur.
export interface MyProfile {
  readonly id: string;
  readonly nom: string;
  readonly prenom: string;
  readonly email: string;
  readonly telephone: string;
  readonly photoPath: string | null;
  readonly role: UserRole;
}

export interface UpdateMyProfileCommand {
  readonly nom: string;
  readonly prenom: string;
  readonly telephone: string;
}

export interface ChangeMyPasswordCommand {
  readonly currentPassword: string;
  readonly newPassword: string;
  readonly confirmPassword: string;
}

export interface MyProfileResponseDto {
  readonly id: number;
  readonly nom: string;
  readonly prenom: string;
  readonly email: string;
  readonly telephone: string;
  readonly photoPath: string | null;
  readonly role: UserRole;
}

export interface UpdateMyProfileRequestDto {
  readonly nom: string;
  readonly prenom: string;
  readonly telephone: string;
}

export interface ChangeMyPasswordRequestDto {
  readonly currentPassword: string;
  readonly newPassword: string;
  readonly confirmPassword: string;
}

export interface ApiErrorResponseDto {
  readonly error?: string;
  readonly status?: number;
  readonly timestamp?: string;
  readonly message?: string;
}
