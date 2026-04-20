import { AdminUserRole } from './admin-user.types';

// Decrit les filtres utilises par la liste admin des utilisateurs.
export type AdminUserRoleFilter = AdminUserRole | 'all';

export interface AdminUserRoleFilterOption {
  readonly value: AdminUserRoleFilter;
  readonly label: string;
}

export const ADMIN_USER_ROLE_FILTER_OPTIONS: ReadonlyArray<AdminUserRoleFilterOption> = [
  { value: 'all', label: 'Tous' },
  { value: 'ADMIN', label: 'Admins' },
  { value: 'PHARMACIEN', label: 'Pharmaciens' },
  { value: 'PATIENT', label: 'Patients' },
  { value: 'ASSISTANT', label: 'Assistants' }
];
