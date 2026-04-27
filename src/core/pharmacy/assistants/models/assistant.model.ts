// Représente les permissions affichées dans l'interface pharmacien.
export type Permission =
  | 'reservations'
  | 'stock'
  | 'notifications'
  | 'reclamations';
// Représente le statut visible dans le tableau assistant.
export type AssistantStatus = 'EN_ATTENTE_ACTIVATION' | 'ACTIVE';

// Décrit une permission affichée dans le formulaire et le tableau.
export interface PermissionOption {
  readonly key: Permission;
  readonly label: string;
  readonly desc: string;
}

// Centralise les permissions affichées dans l'interface assistant.
export const ALL_PERMISSIONS: readonly PermissionOption[] = [
  {
    key: 'reservations',
    label: 'Reservations',
    desc: 'Consulter et traiter les demandes de reservation.',
  },
  {
    key: 'stock',
    label: 'Stock',
    desc: 'Mettre a jour la disponibilite des medicaments.',
  },
  {
    key: 'notifications',
    label: 'Notifications',
    desc: 'Recevoir les alertes et informations importantes.',
  },
  {
    key: 'reclamations',
    label: 'Reclamations',
    desc: 'Envoyer et suivre les reclamations adressees a l administration.',
  },
] as const;

// Décrit le modèle frontend utilisé dans la page des assistants.
export interface Assistant {
  readonly id: string;
  readonly nom: string;
  readonly prenom: string;
  readonly email: string;
  readonly phone: string;
  readonly pharmacyId: string;
  readonly permissions: Permission[];
  readonly status: AssistantStatus;
  readonly createdAt: string;
  readonly lastInvitationSentAt: string | null;
  readonly activatedAt: string | null;
}
