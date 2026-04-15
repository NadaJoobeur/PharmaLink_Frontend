// Centralise les modeles frontend et backend du profil pharmacie.
export interface PharmacyProfile {
  readonly id: string;
  readonly name: string;
  readonly phone: string;
  readonly openingHours: string;
  readonly isOpen: boolean;
  readonly buildingNumber: string;
  readonly street: string;
  readonly city: string;
  readonly postalCode: string;
  readonly pays: string;
  readonly updatedAt: string | null;
}

export interface PharmacyProfileCommand {
  readonly name: string;
  readonly phone: string;
  readonly openingHours: string;
  readonly buildingNumber: string;
  readonly street: string;
  readonly city: string;
  readonly postalCode: string;
  readonly pays: string;
}

export interface PharmacyProfileResponseDto {
  readonly id: number;
  readonly nom: string;
  readonly telephone: string;
  readonly horaires: string;
  readonly estOuvert: boolean;
  readonly numeroBatiment: string;
  readonly rue: string;
  readonly ville: string;
  readonly codePostal: number;
  readonly pays: string;
  readonly dateMiseAJour: string | null;
}

export interface UpdatePharmacyProfileRequestDto {
  readonly nom: string;
  readonly telephone: string;
  readonly horaires: string;
  readonly numeroBatiment: string;
  readonly rue: string;
  readonly ville: string;
  readonly codePostal: number;
  readonly pays: string;
}

export interface ApiErrorResponseDto {
  readonly error?: string;
  readonly status?: number;
  readonly timestamp?: string;
  readonly message?: string;
}
