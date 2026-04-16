import { UserRole } from '../../auth/models/current-user.model';

// Centralise les modeles frontend et backend du profil personnel du staff.
export interface StaffProfile {
  readonly id: string;
  readonly nom: string;
  readonly prenom: string;
  readonly email: string;
  readonly telephone: string;
  readonly photoPath: string | null;
  readonly role: UserRole;
}

export interface UpdateStaffProfileCommand {
  readonly nom: string;
  readonly prenom: string;
  readonly telephone: string;
}

export interface ChangePasswordCommand {
  readonly currentPassword: string;
  readonly newPassword: string;
  readonly confirmPassword: string;
}

export interface StaffProfileResponseDto {
  readonly id: number;
  readonly nom: string;
  readonly prenom: string;
  readonly email: string;
  readonly telephone: string;
  readonly photoPath: string | null;
  readonly role: UserRole;
}

export interface UpdateStaffProfileRequestDto {
  readonly nom: string;
  readonly prenom: string;
  readonly telephone: string;
}

export interface ChangePasswordRequestDto {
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
