// ── Enum statut ─────────────────────────────────────────────────────────────

export enum StatutReservation {
  EnAttente = 'pending',
  Confirmee = 'confirmed',
  Refusee   = 'refused',
  Recuperee = 'retrieved',
  Expiree   = 'expired',
  Annulee   = 'cancelled',
}

// ── Type filtre pour les onglets ─────────────────────────────────────────────
// Les valeurs correspondent exactement aux valeurs de StatutReservation
// pour que la comparaison reservation.status === filtreActif fonctionne directement.

export type FiltreStatutReservation =
  | 'all'
  | 'pending'
  | 'confirmed'
  | 'refused'
  | 'retrieved'
  | 'expired'
  | 'cancelled';

// Onglet de filtrage avec libellé et compteur.
export interface OngletStatutReservation {
  readonly valeur:    FiltreStatutReservation;
  readonly libelle:   string;
  readonly compteur:  number;
}

// ── Interfaces UI (utilisées dans les composants) ────────────────────────────

// Ligne médicament telle qu'elle est consommée par les composants pharmacie.
export interface MedicamentReservation {
  readonly medicamentId: string;
  readonly nom:          string;        // mappé depuis medicationName (backend)
  readonly dci:          string | null; // dénomination commune internationale
  readonly laboratoire:  string | null; // laboratoire fabricant
  readonly dosage:       string | null;
  readonly quantite:     number;
}

// Réservation telle qu'elle est consommée par les composants pharmacie.
export interface Reservation {
  readonly id:               string;            // mappé depuis reservationId (backend)
  readonly nomPatient:       string;
  readonly telephonePatient: string | null;
  readonly emailPatient:     string | null;
  readonly medicaments:      MedicamentReservation[];
  readonly statut:           StatutReservation;
  readonly hasOrdonnance:    boolean;
  readonly ordonnanceUrl:    string | null;
  readonly createdAt:        string;             // ISO 8601
  readonly updatedAt:        string;             // ISO 8601
  readonly confirmedAt:      string | null;
  readonly expiresAt:        string | null;
  readonly motifRefus:       string | null;      // null sauf si statut = Refusee
}

// Payload envoyé au backend pour PATCH /api/reservations/{id}/status.
export interface MettreAJourStatutPayload {
  status:           string;   // valeur de StatutReservation ('pending', 'confirmed'…)
  refusalReason?:   string;   // obligatoire si status = 'refused'
}

// ── Interfaces miroir du JSON backend ────────────────────────────────────────
// Ces interfaces reflètent exactement la réponse JSON du backend.
// Ne pas les utiliser dans les composants — passer par les interfaces UI.

export interface ReservationMedicamentApiReponse {
  medicationId:   number;
  medicationName: string;
  dci:            string | null;
  laboratoire:    string | null;
  dosage:         string | null;
  quantity:       number;
}

export interface ReservationApiReponse {
  reservationId:      number;
  pharmacyId:         number;
  pharmacyName:       string;
  patientName:        string;
  patientPhone:       string | null;
  patientEmail:       string | null;
  status:             string;
  hasOrdonnance:      boolean;
  ordonnanceId:       number | null;
  ordonnanceImageUrl: string | null;
  createdAt:          string;
  updatedAt:          string;
  confirmedAt:        string | null;
  expiresAt:          string | null;
  refusalReason:      string | null;
  medications:        ReservationMedicamentApiReponse[];
}

// ── Fonctions utilitaires d'affichage ─────────────────────────────────────────

// Retourne le libellé français correspondant à un statut de réservation.
export function getLibelleStatut(statut: StatutReservation): string {
  const libelles: Record<StatutReservation, string> = {
    [StatutReservation.EnAttente]: 'En attente',
    [StatutReservation.Confirmee]: 'Confirmée',
    [StatutReservation.Refusee]:   'Refusée',
    [StatutReservation.Recuperee]: 'Récupérée',
    [StatutReservation.Expiree]:   'Expirée',
    [StatutReservation.Annulee]:   'Annulée',
  };
  return libelles[statut];
}

// Couleurs d'affichage associées à un statut de réservation.
export interface CouleurStatut {
  bg:   string;
  text: string;
  dot:  string;
}

// Retourne les couleurs associées à un statut pour le badge d'affichage.
export function getCouleurStatut(statut: StatutReservation): CouleurStatut {
  const couleurs: Record<StatutReservation, CouleurStatut> = {
    [StatutReservation.EnAttente]: { bg: '#FEF3C7', text: '#D97706', dot: '#D97706' },
    [StatutReservation.Confirmee]: { bg: '#DCFCE7', text: '#16A34A', dot: '#16A34A' },
    [StatutReservation.Refusee]:   { bg: '#FEE2E2', text: '#DC2626', dot: '#DC2626' },
    [StatutReservation.Recuperee]: { bg: '#CCFBF1', text: '#0F766E', dot: '#0F766E' },
    [StatutReservation.Expiree]:   { bg: '#FEE2E2', text: '#DC2626', dot: '#DC2626' },
    [StatutReservation.Annulee]:   { bg: '#F3F4F6', text: '#6B7280', dot: '#9CA3AF' },
  };
  return couleurs[statut];
}

// Retourne le temps écoulé depuis une date ISO sous forme lisible en français.
export function tempsEcoule(dateIso: string): string {
  const maintenant = new Date();
  const diffSecondes = Math.floor(
    (maintenant.getTime() - new Date(dateIso).getTime()) / 1000
  );

  if (diffSecondes < 60)    return 'À l\'instant';
  if (diffSecondes < 3600)  return `Il y a ${Math.floor(diffSecondes / 60)} min`;
  if (diffSecondes < 86400) return `Il y a ${Math.floor(diffSecondes / 3600)} h`;
  return `Il y a ${Math.floor(diffSecondes / 86400)} j`;
}

// Extrait les initiales d'un nom complet (2 caractères maximum, en majuscules).
export function getInitiales(nomComplet: string): string {
  return nomComplet
    .split(' ')
    .map(partie => partie[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}