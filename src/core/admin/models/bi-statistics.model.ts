// ─── BI Statistics types — module Cockpit Super Admin ─────────────────────────
// Toutes les structures sont calculées à partir des entités réelles du système
// (pharmacies, réservations, réclamations, utilisateurs). Pas de chiffres injectés.

import { PharmacyStatus } from './pharmacy.model';
import { ReservationStatus } from '../../../models/reservation.model';
import { ReclamationSourceRole, ReclamationStatus } from './reclamation-management.model';
import { UserRole } from './user.model';

// ─── 1. KPIs en-tête (4 chiffres clés du réseau) ──────────────────────────────
export interface BiHeaderKpis {
  readonly networkSize: number;          // pharmacies actives
  readonly networkTotal: number;         // pharmacies tous statuts
  readonly activationRate: number;       // % active / total
  readonly totalReservations: number;
  readonly confirmationRate: number;     // % (confirmees + recuperees) / total
  readonly expirationRate: number;       // % expirees / total
  readonly avgConfirmationMinutes: number; // temps moyen createdAt → confirmedAt
}

// ─── 2. Funnel pharmacies (cycle de vie réseau) ───────────────────────────────
export interface BiPharmacyFunnelStep {
  readonly status: PharmacyStatus;
  readonly label: string;
  readonly count: number;
  readonly share: number; // % du total réseau
}

export interface BiPharmacySignals {
  readonly invitationsExpirees: number;     // invitationExpiree === true
  readonly approuveesNonActives: number;    // APPROUVEE mais pas encore ACTIVE
  readonly attenteEnRetard: number;         // EN_ATTENTE depuis > 7 jours
  readonly maxWaitingDays: number;          // âge max d'une EN_ATTENTE
}

export interface BiPharmacyFunnel {
  readonly steps: ReadonlyArray<BiPharmacyFunnelStep>;
  readonly signals: BiPharmacySignals;
}

// ─── 3. Flux des réservations (qualité de service) ────────────────────────────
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

// ─── 4. Réclamations (qualité support) ────────────────────────────────────────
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
  readonly matrix: ReadonlyArray<BiReclamationCell>;     // status × sourceRole
  readonly topTypes: ReadonlyArray<BiReclamationTopType>;
}

// ─── 5. Couverture territoriale (lecture géo réelle) ──────────────────────────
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

// ─── 6. Top médicaments réels (depuis les réservations effectives) ────────────
export interface BiTopMedication {
  readonly name: string;
  readonly demandCount: number;        // nb total de réservations contenant ce médicament
  readonly totalQuantity: number;      // somme des quantités réservées
  readonly fulfillmentRate: number;    // % récupérées sur demandes
}

// ─── 7. Activité utilisateurs par rôle ────────────────────────────────────────
export interface BiUserActivityRow {
  readonly role: UserRole;
  readonly label: string;
  readonly total: number;
  readonly active: number;
  readonly inactive: number;
  readonly activeRate: number;
}

export interface BiUserActivity {
  readonly rows: ReadonlyArray<BiUserActivityRow>;
  readonly grandTotal: number;
  readonly grandActive: number;
  readonly globalActiveRate: number;
}

// ─── Conteneur final exposé par le service ────────────────────────────────────
export interface BiStatisticsData {
  readonly headerKpis: BiHeaderKpis;
  readonly pharmacyFunnel: BiPharmacyFunnel;
  readonly reservationFlow: BiReservationFlow;
  readonly reclamationOverview: BiReclamationOverview;
  readonly territorialCoverage: BiTerritorialCoverage;
  readonly topMedications: ReadonlyArray<BiTopMedication>;
  readonly userActivity: BiUserActivity;
  readonly generatedAt: string;        // ISO — horodatage du calcul
}
