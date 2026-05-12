import { Injectable, inject } from '@angular/core';
import { catchError, combineLatest, map, Observable, of, switchMap } from 'rxjs';

import { AdminDashboardRepository } from '../repositories/admin-dashboard.repository';
import { resolveAdminUserDisplayStatus } from '../constants/admin-user.constants';
import { StatisticsRepository } from '../repositories/statistics.repository';
import { ReservationStatus } from '../../shared/models/reservation-workflow.model';
import { AdminUserSummary } from '../models/admin-user-summary.model';
import { Pharmacy, PharmacyStatus } from '../models/pharmacy.model';
import { UserRole } from '../models/user.model';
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
  BiUserActivityStatusKey,
  BiUserActivityRow
} from '../models/bi-statistics.model';

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
const MIN_MS = 60_000;

@Injectable({ providedIn: 'root' })
export class StatisticsService {
  private readonly repository = inject(AdminDashboardRepository);
  private readonly statisticsRepository = inject(StatisticsRepository);

  getStatisticsData(): Observable<BiStatisticsData> {
  return combineLatest([
    this.repository.getPharmacies(),
    this.repository.getUserSummaries(),
    this.repository.getAllReservations(),
    this.repository.getAllReclamations()
  ]).pipe(
    switchMap(([pharmacies, userSummaries, reservations, reclamations]) =>
      combineLatest([
        this.statisticsRepository.getHeaderKpis().pipe(
          catchError(() => of(this.buildHeaderKpis(pharmacies, reservations)))
        ),
        this.statisticsRepository.getUserActivity().pipe(
          map((activity) => this.normalizeUserActivity(activity, userSummaries)),
          catchError(() => of(this.buildUserActivity(userSummaries)))
        ),
        this.statisticsRepository.getTerritorialCoverage().pipe(
          catchError(() => of(this.buildTerritorialCoverage(pharmacies, reservations)))
        ),
        this.statisticsRepository.getReclamationOverview().pipe(
          catchError(() => of(this.buildReclamationOverview(reclamations)))
        ),
        this.statisticsRepository.getReservationFlow().pipe(
          catchError(() => of(this.buildReservationFlow(reservations)))
        ),
        this.statisticsRepository.getPharmacyFunnel().pipe(
          catchError(() => of(this.buildPharmacyFunnel(pharmacies)))
        ),
        this.statisticsRepository.getTopMedications().pipe(
          catchError(() => of(this.buildTopMedications(reservations)))
        )
      ]).pipe(
        map(([
          headerKpis,
          userActivity,
          territorialCoverage,
          reclamationOverview,
          reservationFlow,
          pharmacyFunnel,
          topMedications
        ]) =>
          this.buildBiData(
            headerKpis,
            pharmacies,
            userSummaries,
            reservations,
            reclamations,
            userActivity,
            territorialCoverage,
            reclamationOverview,
            reservationFlow,
            pharmacyFunnel,
            topMedications
          )
        )
      )
    ),
    catchError(() => of(this.emptyData()))
  );
}


 private buildBiData(
  headerKpis: BiHeaderKpis,
  pharmacies: ReadonlyArray<Pharmacy>,
  userSummaries: ReadonlyArray<AdminUserSummary>,
  reservations: ReadonlyArray<AdminReservationRecord>,
  reclamations: ReadonlyArray<AdminReclamation>,
  userActivity: BiUserActivity,
  territorialCoverage: BiTerritorialCoverage,
  reclamationOverview: BiReclamationOverview,
  reservationFlow: BiReservationFlow,
  pharmacyFunnel: BiPharmacyFunnel,
  topMedications: ReadonlyArray<BiTopMedication>
): BiStatisticsData {
  return {
    headerKpis,
    pharmacyFunnel,
    reservationFlow,
    reclamationOverview,
    territorialCoverage,
    topMedications,
    userActivity,
    generatedAt: new Date().toISOString()
  };
}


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

  private buildPharmacyFunnel(pharmacies: ReadonlyArray<Pharmacy>): BiPharmacyFunnel {
    const order: ReadonlyArray<{ status: PharmacyStatus; label: string }> = [
      { status: 'EN_ATTENTE', label: 'En attente' },
      { status: 'APPROUVEE', label: 'Approuvee' },
      { status: 'ACTIVE', label: 'Active' },
      { status: 'REFUSEE', label: 'Refusee' },
      { status: 'SUSPENDUE', label: 'Suspendue' }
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

  private buildReservationFlow(reservations: ReadonlyArray<AdminReservationRecord>): BiReservationFlow {
    const total = reservations.length;
    const order: ReadonlyArray<{ status: ReservationStatus; label: string; tone: BiReservationStatusBar['tone'] }> = [
      { status: ReservationStatus.Recuperee, label: 'Recuperees', tone: 'positive' },
      { status: ReservationStatus.Confirmee, label: 'Confirmees', tone: 'positive' },
      { status: ReservationStatus.EnAttente, label: 'En attente', tone: 'neutral' },
      { status: ReservationStatus.Expiree, label: 'Expirees', tone: 'warning' },
      { status: ReservationStatus.Refusee, label: 'Refusees', tone: 'negative' },
      { status: ReservationStatus.Annulee, label: 'Annulees', tone: 'negative' }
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

  private buildReclamationOverview(reclamations: ReadonlyArray<AdminReclamation>): BiReclamationOverview {
    const total = reclamations.length;
    const resolved = reclamations.filter((r) => r.status === 'traitee').length;
    const active = total - resolved;

    const statusOrder: ReadonlyArray<{ status: ReclamationStatus; label: string }> = [
      { status: 'nouvelle', label: 'Nouvelles' },
      { status: 'en_cours', label: 'En cours' },
      { status: 'traitee', label: 'Traitees' }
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

    const typeMap = new Map<string, number>();
    for (const r of reclamations) {
      typeMap.set(r.claimType, (typeMap.get(r.claimType) ?? 0) + 1);
    }
    const topTypes: BiReclamationTopType[] = [...typeMap.entries()]
      .map(([claimType, count]) => ({ claimType, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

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

  private buildTerritorialCoverage(
    pharmacies: ReadonlyArray<Pharmacy>,
    reservations: ReadonlyArray<AdminReservationRecord>
  ): BiTerritorialCoverage {
    const cityMap = new Map<string, { total: number; active: number; reservations: number; recuperated: number }>();

    for (const p of pharmacies) {
      const city = p.city?.trim() || 'Ville inconnue';
      const slot = cityMap.get(city) ?? { total: 0, active: 0, reservations: 0, recuperated: 0 };
      slot.total += 1;
      if (p.status === 'ACTIVE') slot.active += 1;
      cityMap.set(city, slot);
    }

    for (const r of reservations) {
      const city = r.pharmacyCity?.trim() || 'Ville inconnue';
      const slot = cityMap.get(city) ?? { total: 0, active: 0, reservations: 0, recuperated: 0 };
      slot.reservations += 1;
      if (r.status === ReservationStatus.Recuperee) slot.recuperated += 1;
      cityMap.set(city, slot);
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

  private normalizeUserActivity(
    activity: BiUserActivity,
    users: ReadonlyArray<AdminUserSummary>
  ): BiUserActivity {
    const fallback = this.buildUserActivity(users);

    if (!activity || !Array.isArray(activity.statusBreakdown) || activity.statusBreakdown.length < 3) {
      return fallback;
    }

    const hasDetailedRows = activity.rows.every(
      (row) =>
        typeof row.suspended === 'number' &&
        typeof row.pendingActivation === 'number' &&
        typeof row.suspendedRate === 'number' &&
        typeof row.pendingActivationRate === 'number'
    );

    if (
      !hasDetailedRows ||
      typeof activity.grandSuspended !== 'number' ||
      typeof activity.grandPendingActivation !== 'number' ||
      typeof activity.globalSuspendedRate !== 'number' ||
      typeof activity.globalPendingActivationRate !== 'number'
    ) {
      return fallback;
    }

    return activity;
  }

  private buildUserActivity(users: ReadonlyArray<AdminUserSummary>): BiUserActivity {
    const roles: ReadonlyArray<{ role: UserRole; label: string }> = [
      { role: 'pharmacien', label: 'Pharmaciens' },
      { role: 'assistant', label: 'Assistants' },
      { role: 'patient', label: 'Patients' },
      { role: 'admin', label: 'Administrateurs' }
    ];

    const rows: BiUserActivityRow[] = roles.map((entry) => {
      const subset = users.filter((u) => this.toStatisticsRole(u.role) === entry.role);
      const total = subset.length;
      const active = subset.filter((u) => this.userStatusKey(u) === 'active').length;
      const suspended = subset.filter((u) => this.userStatusKey(u) === 'suspended').length;
      const pendingActivation = subset.filter((u) => this.userStatusKey(u) === 'pendingActivation').length;
      return {
        role: entry.role,
        label: entry.label,
        total,
        active,
        suspended,
        pendingActivation,
        inactive: suspended + pendingActivation,
        activeRate: this.percent(active, total),
        suspendedRate: this.percent(suspended, total),
        pendingActivationRate: this.percent(pendingActivation, total)
      };
    });

    const grandTotal = users.length;
    const grandActive = users.filter((u) => this.userStatusKey(u) === 'active').length;
    const grandSuspended = users.filter((u) => this.userStatusKey(u) === 'suspended').length;
    const grandPendingActivation = users.filter((u) => this.userStatusKey(u) === 'pendingActivation').length;

    return {
      rows,
      grandTotal,
      grandActive,
      grandSuspended,
      grandPendingActivation,
      globalActiveRate: this.percent(grandActive, grandTotal),
      globalSuspendedRate: this.percent(grandSuspended, grandTotal),
      globalPendingActivationRate: this.percent(grandPendingActivation, grandTotal),
      statusBreakdown: [
        {
          key: 'active',
          label: 'Actifs',
          count: grandActive,
          rate: this.percent(grandActive, grandTotal)
        },
        {
          key: 'suspended',
          label: 'Suspendus',
          count: grandSuspended,
          rate: this.percent(grandSuspended, grandTotal)
        },
        {
          key: 'pendingActivation',
          label: 'En attente d activation',
          count: grandPendingActivation,
          rate: this.percent(grandPendingActivation, grandTotal)
        }
      ]
    };
  }

  private toStatisticsRole(role: AdminUserSummary['role']): UserRole {
    switch (role) {
      case 'ADMIN':
        return 'admin';
      case 'PATIENT':
        return 'patient';
      case 'PHARMACIEN':
        return 'pharmacien';
      case 'ASSISTANT':
      default:
        return 'assistant';
    }
  }

  private userStatusKey(user: AdminUserSummary): BiUserActivityStatusKey {
    const status = resolveAdminUserDisplayStatus(user.displayStatus, user.statut);

    switch (status) {
      case 'SUSPENDU':
        return 'suspended';
      case 'EN_ATTENTE_ACTIVATION':
        return 'pendingActivation';
      case 'ACTIF':
      default:
        return 'active';
    }
  }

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
        networkSize: 0,
        networkTotal: 0,
        activationRate: 0,
        totalReservations: 0,
        confirmationRate: 0,
        expirationRate: 0,
        avgConfirmationMinutes: 0
      },
      pharmacyFunnel: {
        steps: [],
        signals: { invitationsExpirees: 0, approuveesNonActives: 0, attenteEnRetard: 0, maxWaitingDays: 0 }
      },
      reservationFlow: {
        bars: [],
        total: 0,
        confirmationRate: 0,
        completionRate: 0,
        expirationRate: 0,
        refusalRate: 0,
        cancellationRate: 0,
        avgConfirmationMinutes: 0
      },
      reclamationOverview: {
        total: 0,
        active: 0,
        resolved: 0,
        resolutionRate: 0,
        avgResponseHours: 0,
        statusTotals: [],
        matrix: [],
        topTypes: []
      },
      territorialCoverage: { cities: [], maxReservations: 0, cityCount: 0, underTension: 0 },
      topMedications: [],
      userActivity: {
        rows: [],
        grandTotal: 0,
        grandActive: 0,
        grandSuspended: 0,
        grandPendingActivation: 0,
        globalActiveRate: 0,
        globalSuspendedRate: 0,
        globalPendingActivationRate: 0,
        statusBreakdown: []
      },
      generatedAt: new Date().toISOString()
    };
  }
}

