import { UserRole } from './user.model';

export type UserRoleFilter = UserRole | 'all';

export interface UserRoleFilterOption {
  readonly value: UserRoleFilter;
  readonly label: string;
}

export interface UserRoleOption {
  readonly value: UserRole;
  readonly label: string;
}

export const USER_ROLE_LABELS: Readonly<Record<UserRole, string>> = {
  patient: 'Patient',
  pharmacien: 'Pharmacien',
  assistant: 'Assistant',
  admin: 'Admin'
};

export const USER_ROLE_FILTER_OPTIONS: ReadonlyArray<UserRoleFilterOption> = [
  { value: 'all', label: 'Tous' },
  { value: 'pharmacien', label: 'Pharmaciens' },
  { value: 'patient', label: 'Patients' },
  { value: 'assistant', label: 'Assistants' },
  { value: 'admin', label: 'Admins' }
];

export const USER_ROLE_OPTIONS: ReadonlyArray<UserRoleOption> = [
  { value: 'patient', label: 'Patient' },
  { value: 'pharmacien', label: 'Pharmacien' },
  { value: 'assistant', label: 'Assistant' },
  { value: 'admin', label: 'Admin' }
];