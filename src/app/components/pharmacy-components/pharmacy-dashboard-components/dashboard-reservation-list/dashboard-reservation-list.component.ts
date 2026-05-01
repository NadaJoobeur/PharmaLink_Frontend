import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import {
  getLibelleStatut,
  Reservation,
  StatutReservation,
  tempsEcoule,
} from '../../../../../core/pharmacy/reservations/models/pharmacy-reservation.model';
import { PharmacyReservationService } from '../../../../../core/pharmacy/reservations/services/pharmacy-reservation.service';
import { AdminStatusBadgeComponent } from '../../../../shared/components/admin/admin-status-badge/admin-status-badge.component';

interface StyleBadge {
  readonly bgClass: string;
  readonly textClass: string;
}

@Component({
  selector: 'app-dashboard-reservation-list',
  standalone: true,
  imports: [AdminStatusBadgeComponent],
  templateUrl: './dashboard-reservation-list.component.html',
  styleUrl: './dashboard-reservation-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardReservationListComponent {
  private readonly router = inject(Router);
  private readonly reservationService = inject(PharmacyReservationService);

  readonly loading = signal<boolean>(true);
  readonly error = signal<string | null>(null);
  readonly reservations = signal<readonly Reservation[]>([]);

  readonly pendingReservations = computed(() =>
    this.reservations().filter((reservation) => reservation.statut === StatutReservation.EnAttente)
  );

  readonly visibleReservations = computed(() =>
    this.pendingReservations().slice(0, 4)
  );

  readonly pendingCount = computed(() => this.pendingReservations().length);

  readonly timeAgo = tempsEcoule;

  constructor() {
    this.loadPendingReservations();
  }

  private loadPendingReservations(): void {
    this.loading.set(true);
    this.error.set(null);

    this.reservationService.getAll().subscribe({
      next: (reservations) => {
        this.reservations.set(reservations);
        this.loading.set(false);
      },
      error: (error: Error) => {
        this.error.set(error.message?.trim() || 'Impossible de charger les reservations.');
        this.loading.set(false);
      }
    });
  }

  getMedNames(reservation: Reservation): string {
    return reservation.medicaments
      .map((medicament) => medicament.dosage ? `${medicament.nom} ${medicament.dosage}` : medicament.nom)
      .join(' · ');
  }

  getOrdonnanceLabel(hasOrdonnance: boolean): string {
    return hasOrdonnance ? 'Avec ordonnance' : 'Sans ordonnance';
  }

  getLibelleStatut(statut: Reservation['statut']): string {
    return getLibelleStatut(statut);
  }

  getStatusStyle(statut: StatutReservation): StyleBadge {
    switch (statut) {
      case StatutReservation.Confirmee:
        return { bgClass: 'status-success-bg', textClass: 'status-success-text' };
      case StatutReservation.EnAttente:
        return { bgClass: 'status-warning-bg', textClass: 'status-warning-text' };
      case StatutReservation.Refusee:
      case StatutReservation.Expiree:
        return { bgClass: 'status-danger-bg', textClass: 'status-danger-text' };
      case StatutReservation.Recuperee:
        return { bgClass: 'status-teal-bg', textClass: 'status-teal-text' };
      default:
        return { bgClass: 'status-neutral-bg', textClass: 'status-neutral-text' };
    }
  }

  navigateToAll(): void {
    this.router.navigate(['/pharmacy/reservations']);
  }

  navigateToDetail(id: string): void {
    this.router.navigate(['/pharmacy/reservations', id]);
  }
}
