export enum ReservationStatus {
  EnAttente = 'en_attente',
  Confirmee = 'confirmee',
  Refusee   = 'refusee',
  Recuperee = 'recuperee',
  Expiree   = 'expiree',
  Annulee   = 'annulee',
}

export interface ReservationMedication {
  medicationId: string;
  name:         string;
  dosage:       string;
  quantity:     number;
}

export interface Reservation {
  id:            string;
  patientName:   string;
  patientPhone:  string;
  patientEmail:  string;
  medications:   ReservationMedication[];
  status:        ReservationStatus;
  hasOrdonnance: boolean;
  notes:         string | null;
  createdAt:     string;
  updatedAt:     string;
  confirmedAt:   string | null;
  expiresAt:     string | null;
  refusalReason: string | null;
}

