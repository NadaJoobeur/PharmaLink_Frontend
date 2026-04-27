// Decrit la navigation et le profil affiches dans le shell admin.
export type AdminShellMenuKey =
  | 'dashboard'
  | 'pharmacies'
  | 'reservations'
  | 'medications'
  | 'users'
  | 'reclamations'
  | 'statistics'
  | 'rules'
  | 'settings';

export interface AdminShellNavItem {
  readonly key: AdminShellMenuKey;
  readonly path: string;
  readonly label: string;
  readonly badge?: string;
}

export interface AdminShellProfile {
  readonly name: string;
  readonly role: string;
  readonly email: string;
  readonly photoPath: string | null;
  readonly photoUrl: string | null;
}
