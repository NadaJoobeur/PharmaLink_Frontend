// Ce fichier décrit la réponse brute renvoyée par le backend admin pour une pharmacie.
// Il reste strictement aligné avec les champs exposés par l'API.

export type AdminPharmacyApiStatus =
  | 'EN_ATTENTE'
  | 'APPROUVEE'
  | 'ACTIVE'
  | 'REFUSEE'
  | 'SUSPENDUE';

export interface AdminPharmacyResponse {
  id: number;
  nom: string;
  telephone: string;
  horaires: string;
  estOuvert: boolean;

  numeroBatiment: string;
  rue: string;
  ville: string;
  codePostal: number;
  pays: string;

  latitude: number;
  longitude: number;

  ownerNom: string;
  ownerPrenom: string;
  ownerEmail: string;
  ownerTelephone: string;

  statut: AdminPharmacyApiStatus;
  dateEnvoiLienActivation: string | null;
  invitationExpiree: boolean;
  dateCreation: string;
  dateMiseAJour: string | null;
  motifRefus: string | null;
}
