import { AdminUserSummary } from './admin-user-summary.model';
import { AdminUsersStats } from './admin-users-stats.model';

// Regroupe la liste admin des utilisateurs et ses statistiques.
export interface AdminUsersListResponse {
  readonly users: ReadonlyArray<AdminUserSummary>;
  readonly stats: AdminUsersStats;
}
