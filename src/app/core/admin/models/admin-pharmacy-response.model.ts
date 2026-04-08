export type AdminPharmacyApiStatus = 'EN_ATTENTE' | 'VALIDEE' | 'REFUSEE' | 'SUSPENDUE';

export interface AdminPharmacyResponse {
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

  statut: AdminPharmacyApiStatus;
  dateCreation: string;
  dateMiseAJour: string | null;
  motifRefus: string | null;
}


