import { Injectable, inject } from '@angular/core';
import { catchError, combineLatest, map, Observable, of } from 'rxjs';

import { AdminDashboardRepository } from '../repositories/admin-dashboard.repository';
import { ReservationStatus } from '../../../models/reservation.model';
import { Pharmacy, PharmacyStatus } from '../models/pharmacy.model';
import { AppUser, UserRole } from '../models/user.model';
import { AdminReservationRecord } from '../models/reservation-management.model';
import { AdminReclamation, ReclamationSourceRole, ReclamationStatus } from '../models/reclamation-management.model';
import {
  BiCityCoverage,
  BiHeaderKpis,
  BiPharmacyFunnel,
  BiPharmacyFunnelStep,
  BiPharmacySignals,
  BiReclamationCell,
  BiReclamationOverview,
  BiReclamationStatusTotal,
  BiReclamationTopType,
  BiReservationFlow,
  BiReservationStatusBar,
  BiStatisticsData,
  BiTerritorialCoverage,
  BiTopMedication,
  BiUserActivity,
  BiUserActivityRow
} from '../models/bi-statistics.model';

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
const MIN_MS = 60_000;

@Injectable({ providedIn: 'root' })
export class StatisticsService {
  private readonly repository = inject(AdminDashboardRepository);

  getStatisticsData(): Observable<BiStatisticsData> {
    return combineLatest([
      this.repository.getPharmacies(),
      this.repository.getUsers(),
      this.repository.getAllReservations(),
      this.repository.getAllReclamations()
    ]).pipe(
      map(([pharmacies, users, reservations, reclamations]) =>
        this.buildBiData(pharmacies, users, reservations, reclamations)
      ),
      catchError(() => of(this.emptyData()))
    );
  }

  // ────────────────────────────────────────────────────────────────────────────
  // Construction du conteneur BI complet
  // ────────────────────────────────────────────────────────────────────────────
  private buildBiData(
    pharmacies: ReadonlyArray<Pharmacy>,
    users: ReadonlyArray<AppUser>,
    reservations: ReadonlyArray<AdminReservationRecord>,
    reclamations: ReadonlyArray<AdminReclamation>
  ): BiStatisticsData {
    return {
      headerKpis: this.buildHeaderKpis(pharmacies, reservations),
      pharmacyFunnel: this.buildPharmacyFunnel(pharmacies),
      reservationFlow: this.buildReservationFlow(reservations),
      reclamationOverview: this.buildReclamationOverview(reclamations),
      territorialCoverage: this.buildTerritorialCoverage(pharmacies, reservations),
      topMedications: this.buildTopMedications(reservations),
      userActivity: this.buildUserActivity(users),
      generatedAt: new Date().toISOString()
    };
  }

  // ─── KPIs en-tête ─────────────────────────────────────────────────────────
  private buildHeaderKpis(
    pharmacies: ReadonlyArray<Pharmacy>,
    reservations: ReadonlyArray<AdminReservationRecord>
  ): BiHeaderKpis {
    const networkSize = pharmacies.filter((p) => p.status === 'ACTIVE').length;
    const networkTotal = pharmacies.length;
    const total = reservations.length;
    const confirmed = reservations.filter(
      (r) => r.status === ReservationStatus.Confirmee || r.status === ReservationStatus.Recuperee
    ).length;
    const expired = reservations.filter((r) => r.status === ReservationStatus.Expiree).length;

    return {
      networkSize,
      networkTotal,
      activationRate: this.percent(networkSize, networkTotal),
      totalReservations: total,
      confirmationRate: this.percent(confirmed, total),
      expirationRate: this.percent(expired, total),
      avgConfirmationMinutes: this.avgConfirmationMinutes(reservations)
    };
  }

  // ─── Funnel pharmacies ────────────────────────────────────────────────────
  private buildPharmacyFunnel(pharmacies: ReadonlyArray<Pharmacy>): BiPharmacyFunnel {
    const order: ReadonlyArray<{ status: PharmacyStatus; label: string }> = [
      { status: 'EN_ATTENTE', label: 'En attente' },
      { status: 'APPROUVEE',  label: 'Approuvée' },
      { status: 'ACTIVE',     label: 'Active' },
      { status: 'REFUSEE',    label: 'Refusée' },
      { status: 'SUSPENDUE',  label: 'Suspendue' }
    ];
    const total = pharmacies.length;

    const steps: BiPharmacyFunnelStep[] = order.map((entry) => {
      const count = pharmacies.filter((p) => p.status === entry.status).length;
      return {
        status: entry.status,
        label: entry.label,
        count,
        share: this.percent(count, total)
      };
    });

    const now = Date.now();
    const enAttente = pharmacies.filter((p) => p.status === 'EN_ATTENTE');
    const enAttenteAges = enAttente.map((p) => Math.floor((now - new Date(p.createdAt).getTime()) / DAY_MS));

    const signals: BiPharmacySignals = {
      invitationsExpirees: pharmacies.filter((p) => p.invitationExpiree).length,
      approuveesNonActives: pharmacies.filter((p) => p.status === 'APPROUVEE').length,
      attenteEnRetard: enAttenteAges.filter((d) => d > 7).length,
      maxWaitingDays: enAttenteAges.length > 0 ? Math.max(...enAttenteAges) : 0
    };

    return { steps, signals };
  }

  // ─── Flux des réservations ────────────────────────────────────────────────
  private buildReservationFlow(reservations: ReadonlyArray<AdminReservationRecord>): BiReservationFlow {
    const total = reservations.length;
    const order: ReadonlyArray<{ status: ReservationStatus; label: string; tone: BiReservationStatusBar['tone'] }> = [
      { status: ReservationStatus.Recuperee, label: 'Récupérées',  tone: 'positive' },
      { status: ReservationStatus.Confirmee, label: 'Confirmées',  tone: 'positive' },
      { status: ReservationStatus.EnAttente, label: 'En attente',  tone: 'neutral'  },
      { status: ReservationStatus.Expiree,   label: 'Expirées',    tone: 'warning'  },
      { status: ReservationStatus.Refusee,   label: 'Refusées',    tone: 'negative' },
      { status: ReservationStatus.Annulee,   label: 'Annulées',    tone: 'negative' }
    ];

    const bars: BiReservationStatusBar[] = order.map((entry) => {
      const count = reservations.filter((r) => r.status === entry.status).length;
      return {
        status: entry.status,
        label: entry.label,
        count,
        share: this.percent(count, total),
        tone: entry.tone
      };
    });

    const confirmed = reservations.filter((r) => r.status === ReservationStatus.Confirmee).length;
    const recuperated = reservations.filter((r) => r.status === ReservationStatus.Recuperee).length;
    const refused = reservations.filter((r) => r.status === ReservationStatus.Refusee).length;
    const expired = reservations.filter((r) => r.status === ReservationStatus.Expiree).length;
    const cancelled = reservations.filter((r) => r.status === ReservationStatus.Annulee).length;

    return {
      bars,
      total,
      confirmationRate: this.percent(confirmed + recuperated, total),
      completionRate: this.percent(recuperated, confirmed + recuperated),
      expirationRate: this.percent(expired, total),
      refusalRate: this.percent(refused, total),
      cancellationRate: this.percent(cancelled, total),
      avgConfirmationMinutes: this.avgConfirmationMinutes(reservations)
    };
  }

  // ─── Réclamations ─────────────────────────────────────────────────────────
  private buildReclamationOverview(reclamations: ReadonlyArray<AdminReclamation>): BiReclamationOverview {
    const total = reclamations.length;
    const resolved = reclamations.filter((r) => r.status === 'traitee').length;
    const active = total - resolved;

    const statusOrder: ReadonlyArray<{ status: ReclamationStatus; label: string }> = [
      { status: 'nouvelle', label: 'Nouvelles' },
      { status: 'en_cours', label: 'En cours' },
      { status: 'traitee',  label: 'Traitées' }
    ];
    const statusTotals: BiReclamationStatusTotal[] = statusOrder.map((entry) => ({
      status: entry.status,
      label: entry.label,
      count: reclamations.filter((r) => r.status === entry.status).length
    }));

    const sources: ReadonlyArray<ReclamationSourceRole> = ['patient', 'pharmacien', 'assistant'];
    const matrix: BiReclamationCell[] = [];
    for (const status of statusOrder) {
      for (const source of sources) {
        matrix.push({
          status: status.status,
          sourceRole: source,
          count: reclamations.filter((r) => r.status === status.status && r.sourceRole === source).length
        });
      }
    }

    // Top types de réclamation
    const typeMap = new Map<string, number>();
    for (const r of reclamations) {
      typeMap.set(r.claimType, (typeMap.get(r.claimType) ?? 0) + 1);
    }
    const topTypes: BiReclamationTopType[] = [...typeMap.entries()]
      .map(([claimType, count]) => ({ claimType, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Temps moyen de réponse (sur les traitées uniquement)
    const responseDurations = reclamations
      .filter((r) => r.status === 'traitee' && r.respondedAt)
      .map((r) => new Date(r.respondedAt!).getTime() - new Date(r.createdAt).getTime());
    const avgResponseHours =
      responseDurations.length > 0
        ? Math.round(responseDurations.reduce((a, b) => a + b, 0) / responseDurations.length / HOUR_MS)
        : 0;

    return {
      total,
      active,
      resolved,
      resolutionRate: this.percent(resolved, total),
      avgResponseHours,
      statusTotals,
      matrix,
      topTypes
    };
  }

  // ─── Couverture territoriale ──────────────────────────────────────────────
  private buildTerritorialCoverage(
    pharmacies: ReadonlyArray<Pharmacy>,
    reservations: ReadonlyArray<AdminReservationRecord>
  ): BiTerritorialCoverage {
    const cityMap = new Map<string, { total: number; active: number; reservations: number; recuperated: number }>();

    for (const p of pharmacies) {
      const slot = cityMap.get(p.city) ?? { total: 0, active: 0, reservations: 0, recuperated: 0 };
      slot.total += 1;
      if (p.status === 'ACTIVE') slot.active += 1;
      cityMap.set(p.city, slot);
    }

    for (const r of reservations) {
      const slot = cityMap.get(r.pharmacyCity) ?? { total: 0, active: 0, reservations: 0, recuperated: 0 };
      slot.reservations += 1;
      if (r.status === ReservationStatus.Recuperee) slot.recuperated += 1;
      cityMap.set(r.pharmacyCity, slot);
    }

    const cities: BiCityCoverage[] = [...cityMap.entries()]
      .map(([city, v]) => ({
        city,
        pharmacyTotal: v.total,
        pharmacyActive: v.active,
        reservationCount: v.reservations,
        completionRate: this.percent(v.recuperated, v.reservations)
      }))
      .sort((a, b) => b.reservationCount - a.reservationCount || b.pharmacyTotal - a.pharmacyTotal);

    const maxReservations = cities.reduce((m, c) => Math.max(m, c.reservationCount), 0);
    const underTension = cities.filter((c) => c.reservationCount > 0 && c.completionRate < 50).length;

    return {
      cities,
      maxReservations,
      cityCount: cities.length,
      underTension
    };
  }

  // ─── Top médicaments (calcul réel depuis les réservations) ────────────────
  private buildTopMedications(reservations: ReadonlyArray<AdminReservationRecord>): ReadonlyArray<BiTopMedication> {
    const medMap = new Map<string, { demand: number; quantity: number; recuperated: number }>();

    for (const r of reservations) {
      for (const med of r.medications) {
        const slot = medMap.get(med.name) ?? { demand: 0, quantity: 0, recuperated: 0 };
        slot.demand += 1;
        slot.quantity += med.quantity;
        if (r.status === ReservationStatus.Recuperee) slot.recuperated += 1;
        medMap.set(med.name, slot);
      }
    }

    return [...medMap.entries()]
      .map(([name, v]) => ({
        name,
        demandCount: v.demand,
        totalQuantity: v.quantity,
        fulfillmentRate: this.percent(v.recuperated, v.demand)
      }))
      .sort((a, b) => b.demandCount - a.demandCount || b.totalQuantity - a.totalQuantity)
      .slice(0, 8);
  }

  // ─── Activité utilisateurs par rôle ───────────────────────────────────────
  private buildUserActivity(users: ReadonlyArray<AppUser>): BiUserActivity {
    const roles: ReadonlyArray<{ role: UserRole; label: string }> = [
      { role: 'pharmacien', label: 'Pharmaciens' },
      { role: 'assistant',  label: 'Assistants' },
      { role: 'patient',    label: 'Patients' },
      { role: 'admin',      label: 'Administrateurs' }
    ];

    const rows: BiUserActivityRow[] = roles.map((entry) => {
      const subset = users.filter((u) => u.role === entry.role);
      const total = subset.length;
      const active = subset.filter((u) => u.isActive).length;
      return {
        role: entry.role,
        label: entry.label,
        total,
        active,
        inactive: total - active,
        activeRate: this.percent(active, total)
      };
    });

    const grandTotal = users.length;
    const grandActive = users.filter((u) => u.isActive).length;

    return {
      rows,
      grandTotal,
      grandActive,
      globalActiveRate: this.percent(grandActive, grandTotal)
    };
  }

  // ─── Helpers ───────────────────────────────────────────────────────────────
  private percent(num: number, denom: number): number {
    if (denom === 0) return 0;
    return Math.round((num / denom) * 100);
  }

  private avgConfirmationMinutes(reservations: ReadonlyArray<AdminReservationRecord>): number {
    const durations = reservations
      .filter((r) => r.confirmedAt)
      .map((r) => new Date(r.confirmedAt!).getTime() - new Date(r.createdAt).getTime());
    if (durations.length === 0) return 0;
    const avgMs = durations.reduce((a, b) => a + b, 0) / durations.length;
    return Math.round(avgMs / MIN_MS);
  }

  private emptyData(): BiStatisticsData {
    return {
      headerKpis: {
        networkSize: 0, networkTotal: 0, activationRate: 0,
        totalReservations: 0, confirmationRate: 0, expirationRate: 0,
        avgConfirmationMinutes: 0
      },
      pharmacyFunnel: {
        steps: [],
        signals: { invitationsExpirees: 0, approuveesNonActives: 0, attenteEnRetard: 0, maxWaitingDays: 0 }
      },
      reservationFlow: {
        bars: [], total: 0, confirmationRate: 0, completionRate: 0,
        expirationRate: 0, refusalRate: 0, cancellationRate: 0, avgConfirmationMinutes: 0
      },
      reclamationOverview: {
        total: 0, active: 0, resolved: 0, resolutionRate: 0, avgResponseHours: 0,
        statusTotals: [], matrix: [], topTypes: []
      },
      territorialCoverage: { cities: [], maxReservations: 0, cityCount: 0, underTension: 0 },
      topMedications: [],
      userActivity: { rows: [], grandTotal: 0, grandActive: 0, globalActiveRate: 0 },
      generatedAt: new Date().toISOString()
    };
  }
}
