import {
  ChangeDetectionStrategy,
  Component,
  input,
  inject
} from '@angular/core';
import { Router } from '@angular/router';
import { Reservation } from '../../../../../models/reservation.model';
import {
  getInitials,
  getStatusColor,
  getStatusLabel,
  timeAgo
} from '../../../../utils/reservation.utils';

@Component({
  selector: 'app-reservation-list',
  standalone: true,
  templateUrl: './reservation-list.component.html',
  styleUrl: './reservation-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReservationListComponent {
  private readonly router = inject(Router);

  readonly reservations = input<readonly Reservation[]>([]);

  navigateToDetail(reservationId: string): void {
    this.router.navigate(['/pharmacy/reservations', reservationId]);
  }

  getInitials(fullName: string): string {
    return getInitials(fullName);
  }

  getStatusLabel(status: Reservation['status']): string {
    return getStatusLabel(status);
  }

  getStatusColors(reservation: Reservation) {
    return getStatusColor(reservation.status);
  }

  getMedNames(reservation: Reservation): string {
    return reservation.medications.map(medication => medication.name).join(' · ');
  }

  getOrdonnanceLabel(hasOrdonnance: boolean): string {
    return hasOrdonnance ? 'Avec ordonnance' : 'Sans ordonnance';
  }

  timeAgo(isoDate: string): string {
    return timeAgo(isoDate);
  }
}
