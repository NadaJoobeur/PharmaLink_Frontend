import { AdminStats } from './statistics.model';
import { ReclamationSourceRole, ReclamationStatus } from './reclamation-management.model';

export type DashboardUrgencyLevel = 'low' | 'medium' | 'high' | 'critical';

// Étend AdminStats avec les compteurs spécifiques au dashboard
export interface DashboardStats extends AdminStats {
  readonly totalPharmaciens: number;
  readonly totalAssistants: number;
}

export interface DashboardUrgentPharmacy {
  readonly id: string;
  readonly name: string;
  readonly owner: string;
  readonly city: string;
  readonly submittedAt: string;
  readonly daysWaiting: number;
  readonly urgencyLevel: Exclude<DashboardUrgencyLevel, 'critical'>;
}

export interface DashboardBlockedReservation {
  readonly id: string;
  readonly patientName: string;
  readonly pharmacyName: string;
  readonly pharmacyCity: string;
  readonly medicationNames: ReadonlyArray<string>;
  readonly hasOrdonnance: boolean;
  readonly hoursWaiting: number;
}

export interface DashboardUrgentReclamation {
  readonly id: string;
  readonly senderName: string;
  readonly claimType: string;
  readonly sourceRole: ReclamationSourceRole;
  readonly status: ReclamationStatus;
  readonly hoursOpen: number;
  readonly urgencyLevel: DashboardUrgencyLevel;
}

export interface DashboardCriticalAlert {
  readonly type: 'blocked_reservations' | 'urgent_reclamations' | 'overdue_pharmacies';
  readonly count: number;
  readonly maxAgeLabel: string;
  readonly routerLink: string;
}