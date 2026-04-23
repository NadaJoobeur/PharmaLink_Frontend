import { Injectable, inject } from '@angular/core';
import { Observable, catchError, combineLatest, map, of } from 'rxjs';

import { AdminDashboardRepository } from '../repositories/admin-dashboard.repository';
import { MonthlyStatPoint, TopMedication } from '../models/statistics.model';
import { Pharmacy } from '../models/pharmacy.model';
import { AdminReclamation } from '../models/reclamation-management.model';
import { AdminReservationRecord } from '../models/reservation-management.model';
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
  readonly pendingPharmacies: ReadonlyArray<Pharmacy>; // conservé jusqu'au ticket 8 (refacto page)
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
      this.repository.getActiveReclamations(),
      this.repository.getEnAttenteReservations()
    ]).pipe(
      map(([monthlyStats, topMedications, pharmacies, users, reclamations, pendingReservations]) => {
        const now = Date.now();
        const pendingPharmacies = pharmacies.filter((p) => p.status === 'EN_ATTENTE');

        const stats: DashboardStats = {
          activePharmacies:  pharmacies.filter((p) => p.status === 'ACTIVE').length,
          pendingPharmacies: pendingPharmacies.length,
          totalPatients:     users.filter((u) => u.role === 'patient').length,
          totalPharmaciens:  users.filter((u) => u.role === 'pharmacien').length,
          totalAssistants:   users.filter((u) => u.role === 'assistant').length,
          totalReservations: 1248,
          confirmationRate:  78
        };

        const urgentPharmacies    = this.buildUrgentPharmacies(pendingPharmacies, now);
        const blockedReservations = this.buildBlockedReservations(pendingReservations, now);
        const urgentReclamations  = this.buildUrgentReclamations(reclamations, now);
        const criticalAlerts      = this.buildCriticalAlerts(urgentPharmacies, blockedReservations, urgentReclamations);

        return { stats, monthlyStats, topMedications, pendingPharmacies, urgentPharmacies, blockedReservations, urgentReclamations, criticalAlerts };
      }),
      catchError(() => of(this.emptyDashboard()))
    );
  }

  private buildUrgentPharmacies(pharmacies: ReadonlyArray<Pharmacy>, now: number): ReadonlyArray<DashboardUrgentPharmacy> {
    return pharmacies
      .map((p) => {
        const hoursWaiting = this.diffInHours(now, p.createdAt);
        const daysWaiting = Math.floor(hoursWaiting / 24);
        return {
          id: p.id,
          name: p.name,
          owner: p.owner,
          city: p.city,
          submittedAt: p.createdAt,
          hoursWaiting,
          daysWaiting,
          waitingAgeLabel: this.formatAge(hoursWaiting),
          urgencyLevel: this.pharmacyUrgency(hoursWaiting)
        };
      })
      .sort((a, b) => b.hoursWaiting - a.hoursWaiting);
  }

  private buildBlockedReservations(reservations: ReadonlyArray<AdminReservationRecord>, now: number): ReadonlyArray<DashboardBlockedReservation> {
    return reservations
      .map((r) => {
        const hoursWaiting = this.diffInHours(now, r.createdAt);
        return {
          id: r.id,
          patientName: r.patientName,
          pharmacyName: r.pharmacyName,
          pharmacyCity: r.pharmacyCity,
          medicationNames: r.medications.map((m) => m.name),
          hasOrdonnance: r.hasOrdonnance,
          hoursWaiting,
          waitingAgeLabel: this.formatAge(hoursWaiting)
        };
      })
      .sort((a, b) => b.hoursWaiting - a.hoursWaiting);
  }

  private buildUrgentReclamations(reclamations: ReadonlyArray<AdminReclamation>, now: number): ReadonlyArray<DashboardUrgentReclamation> {
    return reclamations
      .map((r) => {
        const hoursOpen = this.diffInHours(now, r.createdAt);
        return {
          id: r.id,
          senderName: r.senderName,
          claimType: r.claimType,
          sourceRole: r.sourceRole,
          status: r.status,
          hoursOpen,
          openAgeLabel: this.formatAge(hoursOpen),
          urgencyLevel: this.reclamationUrgency(hoursOpen)
        };
      })
      .sort((a, b) => b.hoursOpen - a.hoursOpen);
  }

  private buildCriticalAlerts(
    pharmacies: ReadonlyArray<DashboardUrgentPharmacy>,
    reservations: ReadonlyArray<DashboardBlockedReservation>,
    reclamations: ReadonlyArray<DashboardUrgentReclamation>
  ): ReadonlyArray<DashboardCriticalAlert> {
    const alerts: DashboardCriticalAlert[] = [];

    if (reservations.length > 0) {
      alerts.push({ type: 'blocked_reservations', count: reservations.length, maxAgeLabel: this.formatAge(reservations[0].hoursWaiting), routerLink: '/admin/reservations' });
    }

    const criticalRec = reclamations.filter((r) => r.urgencyLevel === 'critical' || r.urgencyLevel === 'high');
    if (criticalRec.length > 0) {
      alerts.push({ type: 'urgent_reclamations', count: criticalRec.length, maxAgeLabel: this.formatAge(criticalRec[0].hoursOpen), routerLink: '/admin/reclamations' });
    }

    const overduePharmacies = pharmacies.filter((p) => p.urgencyLevel === 'high');
    if (overduePharmacies.length > 0) {
      alerts.push({ type: 'overdue_pharmacies', count: overduePharmacies.length, maxAgeLabel: overduePharmacies[0].waitingAgeLabel, routerLink: '/admin/pharmacies' });
    }

    return alerts;
  }

  private pharmacyUrgency(hours: number): Exclude<DashboardUrgencyLevel, 'critical'> {
    if (hours >= 48) return 'high';
    if (hours >= 24) return 'medium';
    return 'low';
  }

  private reclamationUrgency(hours: number): DashboardUrgencyLevel {
    if (hours >= 48) return 'critical';
    if (hours >= 24) return 'high';
    if (hours >= 12) return 'medium';
    return 'low';
  }

  private formatAge(hours: number): string {
    return hours >= 24 ? `${Math.floor(hours / 24)}j` : `${hours}h`;
  }

  private diffInHours(now: number, isoDate: string): number {
    return Math.max(0, Math.floor((now - new Date(isoDate).getTime()) / 3_600_000));
  }

  private emptyDashboard(): DashboardData {
    return {
      stats: { activePharmacies: 0, pendingPharmacies: 0, totalPatients: 0, totalPharmaciens: 0, totalAssistants: 0, totalReservations: 0, confirmationRate: 0 },
      monthlyStats: [], topMedications: [], pendingPharmacies: [],
      urgentPharmacies: [], blockedReservations: [], urgentReclamations: [], criticalAlerts: []
    };
  }
}
