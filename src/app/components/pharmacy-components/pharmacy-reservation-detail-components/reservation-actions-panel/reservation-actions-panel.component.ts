import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import {
  StatutReservation,
  getLibelleStatut,
} from '../../../../../core/pharmacy/reservations/models/pharmacy-reservation.model';

interface ReservationStatusOption {
  readonly value: StatutReservation;
  readonly label: string;
}

@Component({
  selector: 'app-reservation-actions-panel',
  standalone: true,
  templateUrl: './reservation-actions-panel.component.html',
  styleUrl: './reservation-actions-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReservationActionsPanelComponent {

  readonly statut = input.required<StatutReservation>();
  readonly mode = input<'staff' | 'admin'>('staff');

  readonly ouvrirConfirmation = output<void>();
  readonly ouvrirRefus        = output<void>();
  readonly marquerRecuperee   = output<void>();
  readonly statusSelected     = output<StatutReservation>();

  readonly adminStatusOptions: ReadonlyArray<ReservationStatusOption> = [
    StatutReservation.EnAttente,
    StatutReservation.Confirmee,
    StatutReservation.Refusee,
    StatutReservation.Recuperee,
    StatutReservation.Expiree,
    StatutReservation.Annulee,
  ].map((value) => ({
    value,
    label: getLibelleStatut(value),
  }));

  // Exposé pour utilisation dans le template avec @if.
  readonly StatutReservation = StatutReservation;

  onAdminStatusChange(value: string): void {
    if (!value) {
      return;
    }

    this.statusSelected.emit(value as StatutReservation);
  }
}
