
// représente les données telles qu’elles viennent du formulaire front
// garde les noms actuels des sous-formulaires UI

export interface PharmacyRegisterForm {
  lastName: string;
  firstName: string;
  email: string;
  phone: string;

  pharmacyName: string;
  pharmacyPhone: string;
  openingTime: string;
  closingTime: string;

  numeroBatiment: string;
  rue: string;
  ville: string;
  codePostal: string;
  pays: string;

  latitude: number;
  longitude: number;

  cnopt: File;
  autorisation: File;
}


