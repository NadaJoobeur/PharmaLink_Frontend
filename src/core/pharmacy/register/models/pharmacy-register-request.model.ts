//  représente le contrat attendu par le backend
// on utilise les noms backend exacts pour éviter les erreurs de mapping

export interface PharmacyRegisterRequest {
  ownerNom: string;
  ownerPrenom: string;
  ownerEmail: string;
  ownerTelephone: string;

  nom: string;
  telephone: string;
  horaires: string;

  numeroBatiment: string;
  rue: string;
  ville: string;
  codePostal: number;
  pays: string;

  latitude: number;
  longitude: number;

  cnopt: File;
  autorisation: File;
}

