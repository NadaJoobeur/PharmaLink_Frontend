import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-reservation-page-header',
  standalone: true,
  templateUrl: './reservation-page-header.component.html',
  styleUrl: './reservation-page-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReservationPageHeaderComponent {
  readonly title = input<string>('Réservations');
  readonly subtitle = input<string>('Gérez les réservations de vos patients');
}

