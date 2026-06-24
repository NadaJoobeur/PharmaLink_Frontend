// Modèle représentant une demande d'approvisionnement côté patient.

export type StatutDemande =
  | 'en_attente'
  | 'acceptee'
  | 'disponible'
  | 'refusee'
  | 'annulee';

export interface DemandeApprovisionnement {
  readonly id: number;
  readonly pharmacieId: number;
  readonly pharmacieNom: string;
  readonly medicamentId: number | null;
  readonly nomMedicament: string;
  readonly formePharmaceutique?: string | null;
  readonly dose?: string | null;
  readonly unite?: string | null;
  readonly ordonnanceId?: number | null;
  readonly ordonnanceImageUrl?: string | null;
  readonly statut: StatutDemande;
  readonly message: string | null;
  readonly notePharmacien: string | null;
  readonly delaiEstime: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

// Payload envoyé lors de la création d'une demande d'approvisionnement.
export interface CreerDemandeApprovisionnementPayload {
  readonly pharmacieId: number;
  readonly medicamentId?: number;
  readonly nomMedicamentLibre?: string;
  readonly formePharmaceutique?: string;
  readonly dose?: string;
  readonly unite?: string;
  readonly ordonnanceId?: string | null;
  readonly message?: string;
}
