import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { Router } from '@angular/router';
import {
  getInitiales,
  getLibelleStatut,
  Reservation,
  StatutReservation,
  tempsEcoule,
} from '../../../../../core/pharmacy/reservations/models/pharmacy-reservation.model';
import { AdminStatusBadgeComponent } from '../../../../shared/components/admin/admin-status-badge/admin-status-badge.component';

interface StyleBadge {
  readonly bgClass: string;
  readonly textClass: string;
}

@Component({
  selector: 'app-reservation-list',
  standalone: true,
  imports: [AdminStatusBadgeComponent],
  templateUrl: './reservation-list.component.html',
  styleUrl: './reservation-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReservationListComponent {
  private readonly router = inject(Router);

  readonly reservations = input<readonly Reservation[]>([]);
  readonly supprimer = output<Reservation>();

  naviguerVersDetail(reservationId: string): void {
    this.router.navigate(['/pharmacy/reservations', reservationId]);
  }

  traiterReservation(reservation: Reservation, event: MouseEvent): void {
    event.stopPropagation();
    this.naviguerVersDetail(reservation.id);
  }

  supprimerReservation(reservation: Reservation, event: MouseEvent): void {
    event.stopPropagation();
    this.supprimer.emit(reservation);
  }

  getInitiales(nomComplet: string): string {
    return getInitiales(nomComplet);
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

  getNomsMediacaments(reservation: Reservation): string {
    return reservation.medicaments
      .map((m) => (m.dosage ? `${m.nom} ${m.dosage}` : m.nom))
      .join(' · ');
  }

  getLibelleOrdonnance(hasOrdonnance: boolean): string {
    return hasOrdonnance ? 'Avec ordonnance' : 'Sans ordonnance';
  }

  tempsEcoule(dateIso: string): string {
    return tempsEcoule(dateIso);
  }
}
