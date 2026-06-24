// Modèle d'une demande d'approvisionnement côté personnel pharmacie.

export type StatutDemandeStaff =
  | 'en_attente'
  | 'acceptee'
  | 'disponible'
  | 'refusee'
  | 'annulee';

export type FiltreStatutDemandeStaff = 'all' | StatutDemandeStaff;

export type TypeActionApprovisionnement =
  | 'accepter'
  | 'refuser'
  | 'disponible';

export interface OngletStatutDemandeStaff {
  readonly valeur: FiltreStatutDemandeStaff;
  readonly libelle: string;
  readonly compteur: number;
}

export interface DemandeApprovisionnementStaff {
  readonly id: number;
  readonly patientId: number;
  readonly patientNom: string;
  readonly patientPrenom: string;
  readonly pharmacieId: number;
  readonly pharmacieNom: string;
  readonly medicamentId: number | null;
  readonly nomMedicament: string;
  readonly formePharmaceutique: string | null;
  readonly dose: string | null;
  readonly unite: string | null;
  readonly ordonnanceId: number | null;
  readonly ordonnanceImageUrl: string | null;
  readonly statut: StatutDemandeStaff;
  readonly message: string | null;
  readonly notePharmacien: string | null;
  readonly delaiEstime: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

// Payload envoyé lors du traitement d'une demande par la pharmacie.
export interface TraiterDemandePayload {
  readonly nextStatut: string;
  readonly notePharmacien?: string;
  readonly delaiEstime?: string;
}
