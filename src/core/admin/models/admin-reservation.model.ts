import {
  MedicamentReservation,
  StatutReservation,
} from '../../pharmacy/reservations/models/pharmacy-reservation.model';

// Modele UI pour une réservation vue par l admin — inclut les infos pharmacie absentes du modele pharmacien.
export interface AdminReservation {
  readonly id:               string;
  readonly pharmacyId:       string;
  readonly pharmacyName:     string;
  readonly pharmacyCity:     string | null;
  readonly nomPatient:       string;
  readonly telephonePatient: string | null;
  readonly emailPatient:     string | null;
  readonly medicaments:      MedicamentReservation[];
  readonly statut:           StatutReservation;
  readonly hasOrdonnance:    boolean;
  readonly ordonnanceUrl:    string | null;
  readonly createdAt:        string;
  readonly updatedAt:        string;
  readonly confirmedAt:      string | null;
  readonly expiresAt:        string | null;
  readonly motifRefus:       string | null;
}

// Reponse brute du backend pour une réservation — miroir de ReservationResponse Java.
export interface AdminReservationApiReponse {
  readonly reservationId:    number;
  readonly pharmacyId:       number;
  readonly pharmacyName:     string;
  readonly pharmacyCity:     string | null;
  readonly patientName:      string;
  readonly patientPhone:     string | null;
  readonly patientEmail:     string | null;
  readonly status:           string;
  readonly hasOrdonnance:    boolean;
  readonly ordonnanceImageUrl: string | null;
  readonly createdAt:        string;
  readonly updatedAt:        string;
  readonly confirmedAt:      string | null;
  readonly expiresAt:        string | null;
  readonly refusalReason:    string | null;
  readonly medications:      AdminLigneMedicamentApiReponse[];
}

// Ligne médicament dans la réponse API admin.
export interface AdminLigneMedicamentApiReponse {
  readonly medicationId:   number;
  readonly medicationName: string;
  readonly dci:            string | null;
  readonly laboratoire:    string | null;
  readonly dosage:         string | null;
  readonly quantity:       number;
}

export type AdminReservationFilter = 'all' | StatutReservation;

export interface AdminReservationFilterOption {
  readonly value: AdminReservationFilter;
  readonly label: string;
}

export const ADMIN_RESERVATION_FILTER_OPTIONS: ReadonlyArray<AdminReservationFilterOption> = [
  { value: 'all',                          label: 'Toutes'      },
  { value: StatutReservation.EnAttente,    label: 'En attente'  },
  { value: StatutReservation.Confirmee,    label: 'Confirmées'  },
  { value: StatutReservation.Recuperee,    label: 'Récupérées'  },
  { value: StatutReservation.Refusee,      label: 'Refusées'    },
  { value: StatutReservation.Expiree,      label: 'Expirées'    },
  { value: StatutReservation.Annulee,      label: 'Annulées'    },
];