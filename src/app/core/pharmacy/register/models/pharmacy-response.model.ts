// représente la réponse renvoyée par le backend après POST /api/pharmacie/register

export type PharmacyStatus = 'EN_ATTENTE' | 'VALIDEE' | 'REFUSEE' | 'SUSPENDUE';

export interface PharmacyResponse {
  id: number;

  nom: string;
  telephone: string;
  horaires: string;
  estOuvert: boolean;
  estValide: boolean;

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
  dateCreation: string;
  dateMiseAJour: string | null;
  motifRefus: string | null;
}
