import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { DashboardBlockedReservation } from '../../../../../../core/admin/models/admin-dashboard.model';

@Component({
  selector: 'app-dashboard-blocked-reservations',
  standalone: true,
  imports: [],
  templateUrl: './dashboard-blocked-reservations.component.html',
  styleUrl: './dashboard-blocked-reservations.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardBlockedReservationsComponent {
  readonly reservations = input.required<ReadonlyArray<DashboardBlockedReservation>>();
  readonly manage       = output<void>();
}
