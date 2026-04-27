import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { StatutReservation } from '../../../../../core/pharmacy/reservations/models/pharmacy-reservation.model';

@Component({
  selector: 'app-reservation-actions-panel',
  standalone: true,
  templateUrl: './reservation-actions-panel.component.html',
  styleUrl: './reservation-actions-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReservationActionsPanelComponent {

  readonly statut = input.required<StatutReservation>();

  readonly ouvrirConfirmation = output<void>();
  readonly ouvrirRefus        = output<void>();
  readonly marquerRecuperee   = output<void>();

  // Exposé pour utilisation dans le template avec @if.
  readonly StatutReservation = StatutReservation;
}
