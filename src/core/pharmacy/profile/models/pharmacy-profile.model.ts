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
  readonly latitude: number | null;
  readonly longitude: number | null;
  readonly cnoptUploaded: boolean;
  readonly autorisationUploaded: boolean;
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
  readonly latitude: number;
  readonly longitude: number;
}

export interface PharmacyDocumentsCommand {
  readonly cnopt: File | null;
  readonly autorisation: File | null;
}

export interface PharmacyProfileResponseDto {
  readonly id: number;
  readonly nom: string;
  readonly telephone: string | null;
  readonly horaires: string | null;
  readonly estOuvert: boolean;
  readonly numeroBatiment: string | null;
  readonly rue: string | null;
  readonly ville: string | null;
  readonly codePostal: number | null;
  readonly pays: string | null;
  readonly latitude: number | null;
  readonly longitude: number | null;
  readonly cnoptUploaded: boolean;
  readonly autorisationUploaded: boolean;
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
  readonly latitude: number;
  readonly longitude: number;
}

export interface ApiErrorResponseDto {
  readonly error?: string;
  readonly status?: number;
  readonly timestamp?: string;
  readonly message?: string;
}
