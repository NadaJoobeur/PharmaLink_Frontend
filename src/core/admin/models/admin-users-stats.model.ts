// Decrit les compteurs affiches sur la page admin des utilisateurs.
export interface AdminUsersStats {
  readonly total: number;
  readonly admins: number;
  readonly patients: number;
  readonly pharmaciens: number;
  readonly assistants: number;
  readonly actifs: number;
  readonly inactifs: number;
  readonly suspended: number;
}
