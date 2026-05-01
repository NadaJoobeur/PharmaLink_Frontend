import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Reservation } from '../../../../../core/pharmacy/reservations/models/pharmacy-reservation.model';

@Component({
  selector: 'app-reservation-delete-confirm-modal',
  standalone: true,
  templateUrl: './reservation-delete-confirm-modal.component.html',
  styleUrl: './reservation-delete-confirm-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReservationDeleteConfirmModalComponent {
  readonly visible = input<boolean>(false);
  readonly reservation = input<Reservation | null>(null);

  readonly cancelled = output<void>();
  readonly confirmed = output<void>();

  getMedicamentsLabel(reservation: Reservation): string {
    return reservation.medicaments
      .map((medicament) => medicament.dosage ? `${medicament.nom} ${medicament.dosage}` : medicament.nom)
      .join(' · ');
  }

  getOrdonnanceLabel(hasOrdonnance: boolean): string {
    return hasOrdonnance ? 'Avec ordonnance' : 'Sans ordonnance';
  }
}
