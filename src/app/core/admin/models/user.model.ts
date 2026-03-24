export type UserRole = 'pharmacien' | 'patient';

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
