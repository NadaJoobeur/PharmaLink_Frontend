// Represente les permissions affichees dans l'interface pharmacien.
export type Permission =
  | 'reservations'
  | 'stock'
  | 'approvisionnements'
  | 'notifications'
  | 'reclamations';

// Represente le statut visible dans le tableau assistant.
export type AssistantStatus = 'EN_ATTENTE_ACTIVATION' | 'ACTIF' | 'SUSPENDU';

// Decrit une permission affichee dans le formulaire et le tableau.
export interface PermissionOption {
  readonly key: Permission;
  readonly label: string;
  readonly desc: string;
}

// Centralise les permissions affichees dans l'interface assistant.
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
    key: 'approvisionnements',
    label: 'Approvisionnements',
    desc: 'Consulter et traiter les demandes d approvisionnement des patients.',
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

// Decrit le modele frontend utilise dans la page des assistants.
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
