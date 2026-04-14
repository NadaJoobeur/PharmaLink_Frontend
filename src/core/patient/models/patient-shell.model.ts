export type PatientNavKey =
  | 'home'
  | 'search'
  | 'history'
  | 'notifications'
  | 'profile'
  | 'claim';

export interface PatientNavItem {
  readonly key: PatientNavKey;
  readonly path: string;
  readonly label: string;
  readonly showInBottomNav: boolean;
}
