import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import {
  getCouleurStatut,
  getInitiales,
  getLibelleStatut,
  Reservation,
  tempsEcoule,
} from '../../../../../core/pharmacy/reservations/models/pharmacy-reservation.model';

@Component({
  selector: 'app-reservation-list',
  standalone: true,
  templateUrl: './reservation-list.component.html',
  styleUrl: './reservation-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReservationListComponent {

  private readonly router = inject(Router);
  readonly reservations = input<readonly Reservation[]>([]);

  naviguerVersDetail(reservationId: string): void {
    this.router.navigate(['/pharmacy/reservations', reservationId]);
  }

  getInitiales(nomComplet: string): string {
    return getInitiales(nomComplet);
  }

  getLibelleStatut(statut: Reservation['statut']): string {
    return getLibelleStatut(statut);
  }

  getCouleurStatut(reservation: Reservation) {
    return getCouleurStatut(reservation.statut);
  }

  // Retourne les médicaments avec leur dosage séparés par un point médian.
  getNomsMediacaments(reservation: Reservation): string {
    return reservation.medicaments
      .map(m => m.dosage ? `${m.nom} ${m.dosage}` : m.nom)
      .join(' · ');
  }

  getLibelleOrdonnance(hasOrdonnance: boolean): string {
    return hasOrdonnance ? 'Avec ordonnance' : 'Sans ordonnance';
  }

  tempsEcoule(dateIso: string): string {
    return tempsEcoule(dateIso);
  }
}