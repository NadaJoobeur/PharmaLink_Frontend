export interface AdminStats {
  readonly activePharmacies: number;
  readonly pendingPharmacies: number;
  readonly totalPatients: number;
  readonly totalReservations: number;
  readonly confirmationRate: number;
}

export interface MonthlyStatPoint {
  readonly month: string;
  readonly reservations: number;
  readonly pharmacies: number;
}

export interface TopMedication {
  readonly name: string;
  readonly searches: number;
}

export interface ReservationStatPoint {
  readonly day: string;
  readonly reservations: number;
  readonly confirmees: number;
  readonly refusees: number;
}

export interface ReservationStatusDistribution {
  readonly name: string;
  readonly value: number;
  readonly color: string;
}

export interface CityStatPoint {
  readonly city: string;
  readonly pharmacies: number;
  readonly reservations: number;
}
