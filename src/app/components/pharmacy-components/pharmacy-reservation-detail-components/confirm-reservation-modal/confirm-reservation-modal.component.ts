import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-reservation-modal',
  standalone: true,
  templateUrl: './confirm-reservation-modal.component.html',
  styleUrl: './confirm-reservation-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmReservationModalComponent {
  readonly visible   = input.required<boolean>();
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
}