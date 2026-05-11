import { Injectable, inject } from '@angular/core';
import { Observable, catchError, combineLatest, map, of } from 'rxjs';

import { AdminDashboardRepository } from '../repositories/admin-dashboard.repository';
import { MonthlyStatPoint, TopMedication } from '../models/statistics.model';
import { Pharmacy } from '../models/pharmacy.model';
import { AdminReclamation } from '../models/reclamation-management.model';
import {
  DashboardBlockedReservation,
  DashboardCriticalAlert,
  DashboardStats,
  DashboardUrgencyLevel,
  DashboardUrgentPharmacy,
  DashboardUrgentReclamation
} from '../models/admin-dashboard.model';

export interface DashboardData {
  readonly stats: DashboardStats;
  readonly monthlyStats: ReadonlyArray<MonthlyStatPoint>;
  readonly topMedications: ReadonlyArray<TopMedication>;
  readonly pendingPharmacies: ReadonlyArray<Pharmacy>;
  readonly urgentPharmacies: ReadonlyArray<DashboardUrgentPharmacy>;
  readonly blockedReservations: ReadonlyArray<DashboardBlockedReservation>;
  readonly urgentReclamations: ReadonlyArray<DashboardUrgentReclamation>;
  readonly criticalAlerts: ReadonlyArray<DashboardCriticalAlert>;
}

@Injectable({ providedIn: 'root' })
export class AdminDashboardService {
  private readonly repository = inject(AdminDashboardRepository);

  getDashboardData(): Observable<DashboardData> {
    return combineLatest([
      this.repository.getMonthlyStats(),
      this.repository.getTopMedications(),
      this.repository.getPharmacies(),
      this.repository.getUsers(),
      this.repository.getActiveReclamations()
    ]).pipe(
      map(([monthlyStats, topMedications, pharmacies, users, reclamations]) => {
        const now = Date.now();
        const pendingPharmacies = pharmacies.filter((pharmacy) => pharmacy.status === 'EN_ATTENTE');

        const stats: DashboardStats = {
          activePharmacies: pharmacies.filter((pharmacy) => pharmacy.status === 'ACTIVE').length,
          pendingPharmacies: pendingPharmacies.length,
          totalPatients: users.filter((user) => user.role === 'patient').length,
          totalPharmaciens: users.filter((user) => user.role === 'pharmacien').length,
          totalAssistants: users.filter((user) => user.role === 'assistant').length,
          totalReservations: 1248,
          confirmationRate: 78
        };

        const urgentPharmacies = this.buildUrgentPharmacies(pendingPharmacies, now);
        const blockedReservations = this.buildBlockedReservations(reclamations, now);
        const urgentReclamations = this.buildUrgentReclamations(reclamations, now);
        const criticalAlerts = this.buildCriticalAlerts(
          urgentPharmacies,
          blockedReservations,
          urgentReclamations
        );

        return {
          stats,
          monthlyStats,
          topMedications,
          pendingPharmacies,
          urgentPharmacies,
          blockedReservations,
          urgentReclamations,
          criticalAlerts
        };
      }),
      catchError(() => of(this.emptyDashboard()))
    );
  }

  private buildUrgentPharmacies(
    pharmacies: ReadonlyArray<Pharmacy>,
    now: number
  ): ReadonlyArray<DashboardUrgentPharmacy> {
    return pharmacies
      .map((pharmacy) => {
        const hoursWaiting = this.diffInHours(now, pharmacy.createdAt);
        const daysWaiting = Math.floor(hoursWaiting / 24);

        return {
          id: pharmacy.id,
          name: pharmacy.name,
          owner: pharmacy.owner,
          contactEmail: pharmacy.email?.trim() || '—',
          city: pharmacy.city,
          submittedAt: pharmacy.createdAt,
          hoursWaiting,
          daysWaiting,
          waitingAgeLabel: this.formatAge(hoursWaiting),
          urgencyLevel: this.pharmacyUrgency(hoursWaiting)
        };
      })
      .sort((left, right) => right.hoursWaiting - left.hoursWaiting);
  }

  private buildBlockedReservations(
    reclamations: ReadonlyArray<AdminReclamation>,
    now: number
  ): ReadonlyArray<DashboardBlockedReservation> {
    return reclamations
      .filter(
        (reclamation) =>
          this.isBlockedReservationReclamation(reclamation) && reclamation.status === 'nouvelle'
      )
      .map((reclamation) => {
        const hoursWaiting = this.diffInHours(now, reclamation.createdAt);

        return {
          id: reclamation.id,
          senderName: reclamation.senderName,
          claimType: reclamation.claimType,
          message: reclamation.message,
          createdAt: reclamation.createdAt,
          pharmacyName: reclamation.pharmacyName?.trim() || 'Pharmacie non précisée',
          sourceRole: reclamation.sourceRole,
          hoursWaiting,
          waitingAgeLabel: this.formatAge(hoursWaiting)
        };
      })
      .sort((left, right) => right.hoursWaiting - left.hoursWaiting);
  }

  private buildUrgentReclamations(
    reclamations: ReadonlyArray<AdminReclamation>,
    now: number
  ): ReadonlyArray<DashboardUrgentReclamation> {
    return reclamations
      .filter(
        (reclamation) =>
          !this.isBlockedReservationReclamation(reclamation) && reclamation.status === 'nouvelle'
      )
      .map((reclamation) => {
        const hoursOpen = this.diffInHours(now, reclamation.createdAt);

        return {
          id: reclamation.id,
          senderName: reclamation.senderName,
          claimType: reclamation.claimType,
          message: reclamation.message,
          createdAt: reclamation.createdAt,
          sourceRole: reclamation.sourceRole,
          status: reclamation.status,
          hoursOpen,
          openAgeLabel: this.formatAge(hoursOpen),
          urgencyLevel: 'low' as const
        };
      })
      .sort((left, right) => right.hoursOpen - left.hoursOpen);
  }

  private buildCriticalAlerts(
    pharmacies: ReadonlyArray<DashboardUrgentPharmacy>,
    reservations: ReadonlyArray<DashboardBlockedReservation>,
    reclamations: ReadonlyArray<DashboardUrgentReclamation>
  ): ReadonlyArray<DashboardCriticalAlert> {
    const alerts: DashboardCriticalAlert[] = [];

    if (reservations.length > 0) {
      alerts.push({
        type: 'blocked_reservations',
        count: reservations.length,
        maxAgeLabel: this.formatAge(reservations[0].hoursWaiting),
        routerLink: '/admin/reservations'
      });
    }

    if (reclamations.length > 0) {
      alerts.push({
        type: 'urgent_reclamations',
        count: reclamations.length,
        maxAgeLabel: this.formatAge(reclamations[0].hoursOpen),
        routerLink: '/admin/reclamations'
      });
    }

    const overduePharmacies = pharmacies.filter((pharmacy) => pharmacy.urgencyLevel === 'high');
    if (overduePharmacies.length > 0) {
      alerts.push({
        type: 'overdue_pharmacies',
        count: overduePharmacies.length,
        maxAgeLabel: overduePharmacies[0].waitingAgeLabel,
        routerLink: '/admin/pharmacies'
      });
    }

    return alerts;
  }

  private pharmacyUrgency(hours: number): Exclude<DashboardUrgencyLevel, 'critical'> {
    if (hours >= 48) return 'high';
    if (hours >= 24) return 'medium';
    return 'low';
  }

  private formatAge(hours: number): string {
    return hours >= 24 ? `${Math.floor(hours / 24)}j` : `${hours}h`;
  }

  private diffInHours(now: number, isoDate: string): number {
    return Math.max(0, Math.floor((now - new Date(isoDate).getTime()) / 3_600_000));
  }

  private isBlockedReservationReclamation(reclamation: AdminReclamation): boolean {
    const normalizedClaimType = reclamation.claimType.trim().toLowerCase();
    const normalizedRole = reclamation.sourceRole.trim().toLowerCase();

    const isPharmacienFlowIssue =
      normalizedRole === 'pharmacien' &&
      normalizedClaimType.includes('flux') &&
      (normalizedClaimType.includes('reservation') ||
        normalizedClaimType.includes('réservation'));

    const isPatientReservationNotUpdated =
      normalizedRole === 'patient' &&
      (normalizedClaimType.includes('réservation non mise à jour') ||
        normalizedClaimType.includes('reservation non mise à jour'));

    return isPharmacienFlowIssue || isPatientReservationNotUpdated;
  }

  private emptyDashboard(): DashboardData {
    return {
      stats: {
        activePharmacies: 0,
        pendingPharmacies: 0,
        totalPatients: 0,
        totalPharmaciens: 0,
        totalAssistants: 0,
        totalReservations: 0,
        confirmationRate: 0
      },
      monthlyStats: [],
      topMedications: [],
      pendingPharmacies: [],
      urgentPharmacies: [],
      blockedReservations: [],
      urgentReclamations: [],
      criticalAlerts: []
    };
  }
}
