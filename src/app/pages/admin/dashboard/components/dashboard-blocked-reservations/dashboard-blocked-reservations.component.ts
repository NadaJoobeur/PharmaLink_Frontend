import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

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
  readonly open         = output<string>();
  readonly remove       = output<string>();
  readonly maxRows = 4;
  readonly total = computed(() => this.reservations().length);
  readonly visibleReservations = computed(() => this.reservations().slice(0, this.maxRows));

  buildPreview(reservation: DashboardBlockedReservation): string {
    const preview = reservation.message.replace(/\s+/g, ' ').trim();
    return `${reservation.claimType} - ${preview}`;
  }

  formatTimeAgo(iso: string): string {
    const createdAt = new Date(iso).getTime();

    if (Number.isNaN(createdAt)) {
      return 'Il y a 0 min';
    }

    const diffMinutes = Math.max(0, Math.floor((Date.now() - createdAt) / 60_000));

    if (diffMinutes < 60) {
      return `Il y a ${diffMinutes} min`;
    }

    const diffHours = Math.floor(diffMinutes / 60);

    if (diffHours < 24) {
      return `Il y a ${diffHours} h`;
    }

    const diffDays = Math.floor(diffHours / 24);
    return `Il y a ${diffDays} j`;
  }
}
