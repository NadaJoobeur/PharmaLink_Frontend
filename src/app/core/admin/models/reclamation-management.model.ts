export type ReclamationSourceRole = 'patient' | 'pharmacien' | 'assistant';

export type ReclamationStatus = 'nouvelle' | 'en_cours' | 'traitee';

export type ReclamationStatusFilter = 'all' | ReclamationStatus;

export type ReclamationSourceFilter = 'all' | ReclamationSourceRole;

export interface AdminReclamation {
  readonly id: string;
  readonly sourceRole: ReclamationSourceRole;
  readonly senderName: string;
  readonly senderEmail: string;
  readonly claimType: string;
  readonly message: string;
  readonly pharmacyName: string;
  readonly createdAt: string;
  readonly status: ReclamationStatus;
  readonly response: string | null;
  readonly respondedAt: string | null;
}

export interface AdminReclamationSubmissionPayload {
  readonly sourceRole: ReclamationSourceRole;
  readonly senderName: string;
  readonly senderEmail: string;
  readonly pharmacyName: string;
  readonly claimType: string;
  readonly message: string;
}

export interface ReclamationTypeOption {
  readonly value: string;
  readonly label: string;
}

export interface AdminReclamationResponsePayload {
  readonly response: string;
  readonly nextStatus: Exclude<ReclamationStatus, 'nouvelle'>;
}

export interface AdminReclamationStatusCounts {
  readonly all: number;
  readonly nouvelle: number;
  readonly en_cours: number;
  readonly traitee: number;
}

export interface AdminReclamationRoleCounts {
  readonly all: number;
  readonly patient: number;
  readonly pharmacien: number;
  readonly assistant: number;
}

export interface AdminReclamationStatusFilterOption {
  readonly value: ReclamationStatusFilter;
  readonly label: string;
}

export interface AdminReclamationSourceFilterOption {
  readonly value: ReclamationSourceFilter;
  readonly label: string;
}

export const ADMIN_RECLAMATION_STATUS_FILTER_OPTIONS: ReadonlyArray<AdminReclamationStatusFilterOption> = [
  { value: 'all', label: 'Toutes' },
  { value: 'nouvelle', label: 'Nouvelles' },
  { value: 'en_cours', label: 'En cours' },
  { value: 'traitee', label: 'Traitees' }
];

export const ADMIN_RECLAMATION_SOURCE_FILTER_OPTIONS: ReadonlyArray<AdminReclamationSourceFilterOption> = [
  { value: 'all', label: 'Tous les profils' },
  { value: 'patient', label: 'Patients' },
  { value: 'pharmacien', label: 'Pharmaciens' },
  { value: 'assistant', label: 'Assistants' }
];

export const ADMIN_RECLAMATION_STATUS_LABELS: Readonly<Record<ReclamationStatus, string>> = {
  nouvelle: 'Nouvelle',
  en_cours: 'En cours',
  traitee: 'Traitee'
};

export const ADMIN_RECLAMATION_ROLE_LABELS: Readonly<Record<ReclamationSourceRole, string>> = {
  patient: 'Patient',
  pharmacien: 'Pharmacien',
  assistant: 'Assistant'
};

export const PATIENT_RECLAMATION_TYPE_OPTIONS: ReadonlyArray<ReclamationTypeOption> = [
  { value: 'reservation_suivi', label: 'Reservation non mise a jour' },
  { value: 'medicament_indisponible', label: 'Medicament non trouve ou manquant' },
  { value: 'ordonnance_verification', label: 'Probleme de verification d ordonnance' },
  { value: 'retard_retrait', label: 'Retard de traitement ou de retrait' },
  { value: 'facturation', label: 'Erreur de facturation ou de prix' },
  { value: 'compte_patient', label: 'Blocage de compte ou de profil patient' },
  { value: 'autre', label: 'Autre' }
];

export const STAFF_RECLAMATION_TYPE_OPTIONS: ReadonlyArray<ReclamationTypeOption> = [
  { value: 'stock_sync', label: 'Incoherence de stock synchronise' },
  { value: 'reservation_queue', label: 'Probleme de flux des reservations' },
  { value: 'assistant_access', label: 'Acces assistant bloque ou limite' },
  { value: 'notification_bug', label: 'Notifications incorrectes ou dupliquees' },
  { value: 'catalogue_update', label: 'Mise a jour catalogue impossible' },
  { value: 'compte_pharmacie', label: 'Parametres compte pharmacie indisponibles' },
  { value: 'autre', label: 'Autre' }
];
