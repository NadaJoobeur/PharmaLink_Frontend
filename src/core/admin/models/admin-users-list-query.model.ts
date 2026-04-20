import { AdminUserRole } from './admin-user.types';

// Decrit les parametres de lecture de la liste admin des utilisateurs.
export interface AdminUsersListQuery {
  readonly search: string;
  readonly role: AdminUserRole | null;
}
