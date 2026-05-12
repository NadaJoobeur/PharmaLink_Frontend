// â”€â”€â”€ BI Statistics types â€” module Cockpit Super Admin â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Toutes les structures sont calculÃ©es Ã  partir des entitÃ©s rÃ©elles du systÃ¨me
// (pharmacies, rÃ©servations, rÃ©clamations, utilisateurs). Pas de chiffres injectÃ©s.

import { PharmacyStatus } from './pharmacy.model';
import { ReservationStatus } from '../../shared/models/reservation-workflow.model';
import { ReclamationSourceRole, ReclamationStatus } from './reclamation-management.model';
import { UserRole } from './user.model';

// â”€â”€â”€ 1. KPIs en-tÃªte (4 chiffres clÃ©s du rÃ©seau) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export interface BiHeaderKpis {
  readonly networkSize: number;          // pharmacies actives
  readonly networkTotal: number;         // pharmacies tous statuts
  readonly activationRate: number;       // % active / total
  readonly totalReservations: number;
  readonly confirmationRate: number;     // % (confirmees + recuperees) / total
  readonly expirationRate: number;       // % expirees / total
  readonly avgConfirmationMinutes: number; // temps moyen createdAt â†’ confirmedAt
}

// â”€â”€â”€ 2. Funnel pharmacies (cycle de vie rÃ©seau) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export interface BiPharmacyFunnelStep {
  readonly status: PharmacyStatus;
  readonly label: string;
  readonly count: number;
  readonly share: number; // % du total rÃ©seau
}

export interface BiPharmacySignals {
  readonly invitationsExpirees: number;     // invitationExpiree === true
  readonly approuveesNonActives: number;    // APPROUVEE mais pas encore ACTIVE
  readonly attenteEnRetard: number;         // EN_ATTENTE depuis > 7 jours
  readonly maxWaitingDays: number;          // Ã¢ge max d'une EN_ATTENTE
}

export interface BiPharmacyFunnel {
  readonly steps: ReadonlyArray<BiPharmacyFunnelStep>;
  readonly signals: BiPharmacySignals;
}

// â”€â”€â”€ 3. Flux des rÃ©servations (qualitÃ© de service) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export interface BiReservationStatusBar {
  readonly status: ReservationStatus;
  readonly label: string;
  readonly count: number;
  readonly share: number;
  readonly tone: 'positive' | 'neutral' | 'warning' | 'negative';
}

export interface BiReservationFlow {
  readonly bars: ReadonlyArray<BiReservationStatusBar>;
  readonly total: number;
  readonly confirmationRate: number;     // (Confirmee + Recuperee) / total
  readonly completionRate: number;       // Recuperee / (Confirmee + Recuperee)
  readonly expirationRate: number;       // Expiree / total
  readonly refusalRate: number;          // Refusee / total
  readonly cancellationRate: number;     // Annulee / total
  readonly avgConfirmationMinutes: number;
}

// â”€â”€â”€ 4. RÃ©clamations (qualitÃ© support) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export interface BiReclamationCell {
  readonly sourceRole: ReclamationSourceRole;
  readonly status: ReclamationStatus;
  readonly count: number;
}

export interface BiReclamationStatusTotal {
  readonly status: ReclamationStatus;
  readonly label: string;
  readonly count: number;
}

export interface BiReclamationTopType {
  readonly claimType: string;
  readonly count: number;
}

export interface BiReclamationOverview {
  readonly total: number;
  readonly active: number;             // nouvelle + en_cours
  readonly resolved: number;           // traitee
  readonly resolutionRate: number;     // traitee / total
  readonly avgResponseHours: number;   // moyenne (respondedAt - createdAt) sur traitees
  readonly statusTotals: ReadonlyArray<BiReclamationStatusTotal>;
  readonly matrix: ReadonlyArray<BiReclamationCell>;     // status Ã— sourceRole
  readonly topTypes: ReadonlyArray<BiReclamationTopType>;
}

// â”€â”€â”€ 5. Couverture territoriale (lecture gÃ©o rÃ©elle) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export interface BiCityCoverage {
  readonly city: string;
  readonly pharmacyTotal: number;
  readonly pharmacyActive: number;
  readonly reservationCount: number;
  readonly completionRate: number;     // recuperees / total ville
}

export interface BiTerritorialCoverage {
  readonly cities: ReadonlyArray<BiCityCoverage>;
  readonly maxReservations: number;    // pour normaliser les barres
  readonly cityCount: number;
  readonly underTension: number;       // villes avec completionRate < 50%
}

// â”€â”€â”€ 6. Top mÃ©dicaments rÃ©els (depuis les rÃ©servations effectives) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export interface BiTopMedication {
  readonly name: string;
  readonly demandCount: number;        // nb total de rÃ©servations contenant ce mÃ©dicament
  readonly totalQuantity: number;      // somme des quantitÃ©s rÃ©servÃ©es
  readonly fulfillmentRate: number;    // % rÃ©cupÃ©rÃ©es sur demandes
}

// â”€â”€â”€ 7. ActivitÃ© utilisateurs par rÃ´le â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export interface BiUserActivityRow {
  readonly role: UserRole;
  readonly label: string;
  readonly total: number;
  readonly active: number;
  readonly suspended: number;
  readonly pendingActivation: number;
  readonly inactive: number;
  readonly activeRate: number;
  readonly suspendedRate: number;
  readonly pendingActivationRate: number;
}

export type BiUserActivityStatusKey = 'active' | 'suspended' | 'pendingActivation';

export interface BiUserActivityStatusSlice {
  readonly key: BiUserActivityStatusKey;
  readonly label: string;
  readonly count: number;
  readonly rate: number;
}

export interface BiUserActivity {
  readonly rows: ReadonlyArray<BiUserActivityRow>;
  readonly grandTotal: number;
  readonly grandActive: number;
  readonly grandSuspended: number;
  readonly grandPendingActivation: number;
  readonly globalActiveRate: number;
  readonly globalSuspendedRate: number;
  readonly globalPendingActivationRate: number;
  readonly statusBreakdown: ReadonlyArray<BiUserActivityStatusSlice>;
}

// â”€â”€â”€ Conteneur final exposÃ© par le service â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export interface BiStatisticsData {
  readonly headerKpis: BiHeaderKpis;
  readonly pharmacyFunnel: BiPharmacyFunnel;
  readonly reservationFlow: BiReservationFlow;
  readonly reclamationOverview: BiReclamationOverview;
  readonly territorialCoverage: BiTerritorialCoverage;
  readonly topMedications: ReadonlyArray<BiTopMedication>;
  readonly userActivity: BiUserActivity;
  readonly generatedAt: string;        // ISO â€” horodatage du calcul
}

