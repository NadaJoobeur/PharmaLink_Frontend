import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ChevronRight, Clock, Inbox, LucideAngularModule, Package } from 'lucide-angular';

import { PatientAppFacade } from '../../../../../core/patient/facades/patient-app.facade';
import { ReservationStatus } from '../../../../../core/patient/models/reservation.model';
import { StatusBadgeComponent } from '../../../../shared/components/patient/status-badge/status-badge.component';

interface HistoryFilterOption {
  readonly label: string;
  readonly value: ReservationStatus | 'all';
}

@Component({
  selector: 'app-patient-history-page',
  standalone: true,
  imports: [LucideAngularModule, StatusBadgeComponent],
  templateUrl: './patient-history-page.component.html',
  styleUrl: './patient-history-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientHistoryPageComponent {
  readonly facade = inject(PatientAppFacade);
  private readonly router = inject(Router);

  readonly selectedFilter = signal<ReservationStatus | 'all'>('all');

  readonly filterOptions: ReadonlyArray<HistoryFilterOption> = [
    { label: 'Toutes', value: 'all' },
    { label: 'En cours', value: 'pending' },
    { label: 'Confirm\u00e9es', value: 'confirmed' },
    { label: 'R\u00e9cup\u00e9r\u00e9es', value: 'retrieved' },
    { label: 'Expir\u00e9es', value: 'expired' }
  ];

  readonly filteredReservations = computed(() => {
    const filter = this.selectedFilter();
    if (filter === 'all') {
      return this.facade.reservations();
    }

    return this.facade.reservations().filter((reservation) => reservation.status === filter);
  });

  protected readonly packageIcon = Package;
  protected readonly clockIcon = Clock;
  protected readonly chevronRightIcon = ChevronRight;
  protected readonly inboxIcon = Inbox;

  openReservation(reservationId: string): void {
    void this.router.navigate(['/patient/reservation', reservationId]);
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }
}
