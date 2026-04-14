export type UserRole = 'patient' | 'pharmacien' | 'assistant' | 'admin';

export interface CreateUserPayload {
  readonly prenom: string;
  readonly nom: string;
  readonly email: string;
  readonly password: string;
  readonly role: UserRole;
}

export interface UpdateUserPayload {
  readonly prenom: string;
  readonly nom: string;
  readonly email: string;
  readonly role: UserRole;
}

export interface AppUser {
  readonly id: string;
  readonly prenom: string;
  readonly nom: string;
  readonly email: string;
  readonly telephone?: string;
  readonly adresse?: string;
  readonly role: UserRole;
  readonly createdAt: string;
  readonly isActive: boolean;
}
