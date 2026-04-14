// Ce fichier décrit la réponse backend reçue après l'inscription d'une pharmacie.
// Il reste synchronisé avec le modèle de statut et les champs exposés par l'API.

export type PharmacyStatus =
  | 'EN_ATTENTE'
  | 'APPROUVEE'
  | 'ACTIVE'
  | 'REFUSEE'
  | 'SUSPENDUE';

export interface PharmacyResponse {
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

  statut: PharmacyStatus;
  dateEnvoiLienActivation: string | null;
  invitationExpiree: boolean;
  dateCreation: string;
  dateMiseAJour: string | null;
  motifRefus: string | null;
}
