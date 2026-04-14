import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Eye, LucideAngularModule } from 'lucide-angular';

import { ReservationStatus } from '../../../../../models/reservation.model';
import { getStatusLabel } from '../../../../utils/reservation.utils';
import { AdminReservationRecord } from '../../../../../core/admin/models/reservation-management.model';
import { AdminStatusBadgeComponent } from '../../../../shared/components/admin/admin-status-badge/admin-status-badge.component';

interface StatusBadgeStyle {
  readonly bgClass: string;
  readonly textClass: string;
}

@Component({
  selector: 'app-reservation-management-table',
  standalone: true,
  imports: [DatePipe, LucideAngularModule, AdminStatusBadgeComponent],
  templateUrl: './reservation-management-table.component.html',
  styleUrl: './reservation-management-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReservationManagementTableComponent {
  readonly eyeIcon = Eye;

  readonly reservations = input.required<ReadonlyArray<AdminReservationRecord>>();
  readonly open = output<string>();

  openReservation(reservationId: string): void {
    this.open.emit(reservationId);
  }

  getStatusLabel(status: ReservationStatus): string {
    return getStatusLabel(status);
  }

  getStatusStyle(status: ReservationStatus): StatusBadgeStyle {
    switch (status) {
      case ReservationStatus.Confirmee:
        return { bgClass: 'status-success-bg', textClass: 'status-success-text' };
      case ReservationStatus.EnAttente:
        return { bgClass: 'status-warning-bg', textClass: 'status-warning-text' };
      case ReservationStatus.Refusee:
      case ReservationStatus.Expiree:
        return { bgClass: 'status-danger-bg', textClass: 'status-danger-text' };
      case ReservationStatus.Recuperee:
        return { bgClass: 'status-teal-bg', textClass: 'status-teal-text' };
      case ReservationStatus.Annulee:
      default:
        return { bgClass: 'status-blue-bg', textClass: 'status-blue-text' };
    }
  }

  getMedicationSummary(reservation: AdminReservationRecord): string {
    return reservation.medications.map((item) => `${item.name} x${item.quantity}`).join(' | ');
  }
}