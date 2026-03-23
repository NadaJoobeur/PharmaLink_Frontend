export type Permission = 'reservations' | 'stock' | 'notifications';

export interface Assistant {
  readonly id:          string;
  readonly nom:         string;
  readonly prenom:      string;
  readonly email:       string;
  readonly phone:       string;
  readonly pharmacyId:  string;
  readonly permissions: Permission[];
  readonly isActive:    boolean;
  readonly createdAt:   string;
}

export interface PermissionConfig {
  key:   Permission;
  label: string;
  desc:  string;
}

export const ALL_PERMISSIONS: PermissionConfig[] = [
  { key: 'reservations',  label: 'Réservations', desc: 'Voir et traiter les réservations'  },
  { key: 'stock',         label: 'Stock',         desc: 'Gérer le stock de médicaments'     },
  { key: 'notifications', label: 'Notifications', desc: 'Voir les notifications'            },
];
