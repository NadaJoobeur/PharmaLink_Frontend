import { UserRole } from './user.model';

export type UserRoleFilter = UserRole | 'all';

export interface UserRoleFilterOption {
  readonly value: UserRoleFilter;
  readonly label: string;
}

export const USER_ROLE_LABELS: Readonly<Record<UserRole, string>> = {
  pharmacien: 'Pharmacien',
  patient: 'Patient'
};

export const USER_ROLE_FILTER_OPTIONS: ReadonlyArray<UserRoleFilterOption> = [
  { value: 'all', label: 'Tous' },
  { value: 'pharmacien', label: 'Pharmaciens' },
  { value: 'patient', label: 'Patients' }
];