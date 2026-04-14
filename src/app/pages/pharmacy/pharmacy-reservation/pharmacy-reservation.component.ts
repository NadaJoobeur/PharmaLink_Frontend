import { ChangeDetectionStrategy, Component, computed, inject, signal, OnInit } from '@angular/core';
import { ReservationPageHeaderComponent } from '../../../components/pharmacy-components/pharmacy-reservation-components/reservation-page-header/reservation-page-header.component';
import { ReservationSearchBarComponent } from '../../../components/pharmacy-components/pharmacy-reservation-components/reservation-search-bar/reservation-search-bar.component';
import { ReservationStatusTabsComponent } from '../../../components/pharmacy-components/pharmacy-reservation-components/reservation-status-tabs/reservation-status-tabs.component';
import { ReservationListComponent } from '../../../components/pharmacy-components/pharmacy-reservation-components/reservation-list/reservation-list.component';
import { ReservationStatus as TabStatus } from '../../../../models/reservation-status-tabs.model';
import { Reservation, ReservationStatus } from '../../../../models/reservation.model';
import { ReservationService } from '../../../../services/reservation.service';
import { PageTitleService } from '../../../../services/page-title.service';
@Component({
  selector: 'app-pharmacy-reservations',
  standalone: true,
  imports: [
    ReservationPageHeaderComponent,
    ReservationSearchBarComponent,
    ReservationStatusTabsComponent,
    ReservationListComponent,
  ],
  templateUrl: './pharmacy-reservation.component.html',
  styleUrl: './pharmacy-reservation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PharmacyReservationsComponent implements OnInit {

  private readonly reservationService = inject(ReservationService);

  readonly searchTerm   = signal('');
  readonly activeStatus = signal<TabStatus>('all');
  readonly reservations = signal<readonly Reservation[]>([]);
  private readonly titleService = inject(PageTitleService);

  ngOnInit(): void {
    this.titleService.set('Réservations');
    this.reservationService.getAll().subscribe(data => {
      this.reservations.set(data);
    });

  }

  readonly filteredReservations = computed(() => {
    const search       = this.searchTerm().trim().toLowerCase();
    const activeStatus = this.activeStatus();

    return this.reservations().filter(reservation => {
      const matchesSearch =
        !search ||
        reservation.patientName.toLowerCase().includes(search) ||
        reservation.medications.some(m => m.name.toLowerCase().includes(search));

      const matchesStatus =
        activeStatus === 'all' || reservation.status === activeStatus;

      return matchesSearch && matchesStatus;
    });
  });

  readonly reservationCounts = computed((): Record<TabStatus, number> => ({
    all:        this.reservations().length,
    en_attente: this.reservations().filter(r => r.status === ReservationStatus.EnAttente).length,
    confirmee:  this.reservations().filter(r => r.status === ReservationStatus.Confirmee).length,
    recuperee:  this.reservations().filter(r => r.status === ReservationStatus.Recuperee).length,
    refusee:    this.reservations().filter(r => r.status === ReservationStatus.Refusee).length,
    expiree:    this.reservations().filter(r => r.status === ReservationStatus.Expiree).length,
    annulee:    this.reservations().filter(r => r.status === ReservationStatus.Annulee).length,
  }));
}


