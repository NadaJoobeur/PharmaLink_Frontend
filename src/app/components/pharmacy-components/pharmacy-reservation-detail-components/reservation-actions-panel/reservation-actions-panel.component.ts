import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ReservationStatus } from '../../../../../models/reservation.model';

@Component({
  selector: 'app-reservation-actions-panel',
  standalone: true,
  templateUrl: './reservation-actions-panel.component.html',
  styleUrl: './reservation-actions-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReservationActionsPanelComponent {
  readonly status = input.required<ReservationStatus>();

  readonly openConfirm = output<void>();
  readonly openRefuse  = output<void>();
  readonly pickup      = output<void>();

  readonly ReservationStatus = ReservationStatus;
}