import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReservationStatus } from '../../../models/reservation.model';

import {
  ADMIN_RESERVATION_FILTER_OPTIONS,
  AdminReservationFilter,
  AdminReservationRecord,
  AdminReservationStatusCounts
} from '../models/reservation-management.model';
import { ReservationManagementService } from '../services/reservation-management.service';

@Injectable({ providedIn: 'root' })
export class ReservationManagementFacade {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(ReservationManagementService);

  private readonly reservationsState = signal<ReadonlyArray<AdminReservationRecord>>([]);
  private readonly searchState = signal<string>('');
  private readonly filterState = signal<AdminReservationFilter>('all');
  private readonly loadingState = signal<boolean>(false);
  private readonly errorState = signal<string | null>(null);

  readonly reservations = computed(() => this.reservationsState());
  readonly search = computed(() => this.searchState());
  readonly filter = computed(() => this.filterState());
  readonly loading = computed(() => this.loadingState());
  readonly error = computed(() => this.errorState());

  readonly counts = computed<AdminReservationStatusCounts>(() => {
    const reservations = this.reservationsState();

    return {
      all: reservations.length,
      en_attente: reservations.filter((item) => item.status === ReservationStatus.EnAttente).length,
      confirmee: reservations.filter((item) => item.status === ReservationStatus.Confirmee).length,
      recuperee: reservations.filter((item) => item.status === ReservationStatus.Recuperee).length,
      refusee: reservations.filter((item) => item.status === ReservationStatus.Refusee).length,
      expiree: reservations.filter((item) => item.status === ReservationStatus.Expiree).length,
      annulee: reservations.filter((item) => item.status === ReservationStatus.Annulee).length
    };
  });

  readonly filterOptions = computed(() =>
    ADMIN_RESERVATION_FILTER_OPTIONS.map((option) => ({
      value: option.value,
      label: option.label,
      count: this.getCountForFilter(option.value)
    }))
  );

  readonly filteredReservations = computed(() => {
    const term = this.searchState().trim().toLowerCase();
    const filter = this.filterState();

    const filtered = this.reservationsState().filter((reservation) => {
      const matchesSearch =
        !term ||
        reservation.id.toLowerCase().includes(term) ||
        reservation.patientEmail.toLowerCase().includes(term) ||
        reservation.pharmacyName.toLowerCase().includes(term);

      const matchesFilter = filter === 'all' || reservation.status === filter;

      return matchesSearch && matchesFilter;
    });

    return [...filtered].sort((first, second) =>
      new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime()
    );
  });

  loadReservations(): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    this.service
      .getReservations()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((reservations) => {
        this.reservationsState.set(reservations);
        this.loadingState.set(false);

        if (reservations.length === 0) {
          this.errorState.set('Aucune reservation disponible pour le moment.');
        }
      });
  }

  setSearch(value: string): void {
    this.searchState.set(value);
  }

  setFilter(value: AdminReservationFilter): void {
    this.filterState.set(value);
  }

  clearError(): void {
    this.errorState.set(null);
  }

  private getCountForFilter(filter: AdminReservationFilter): number {
    const counts = this.counts();

    if (filter === 'all') {
      return counts.all;
    }

    return counts[filter];
  }
}
