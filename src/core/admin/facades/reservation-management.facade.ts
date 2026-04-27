import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { StatutReservation } from '../../pharmacy/reservations/models/pharmacy-reservation.model';
import {
  ADMIN_RESERVATION_FILTER_OPTIONS,
  AdminReservation,
  AdminReservationFilter,
} from '../models/admin-reservation.model';
import { ReservationManagementService } from '../services/reservation-management.service';

@Injectable({ providedIn: 'root' })
export class ReservationManagementFacade {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service    = inject(ReservationManagementService);

  private readonly reservationsState = signal<ReadonlyArray<AdminReservation>>([]);
  private readonly searchState       = signal<string>('');
  private readonly filterState       = signal<AdminReservationFilter>('all');
  private readonly loadingState      = signal<boolean>(false);
  private readonly errorState        = signal<string | null>(null);

  readonly reservations = computed(() => this.reservationsState());
  readonly search       = computed(() => this.searchState());
  readonly filter       = computed(() => this.filterState());
  readonly loading      = computed(() => this.loadingState());
  readonly error        = computed(() => this.errorState());

  // Compteurs par statut pour les badges de filtres.
  readonly counts = computed(() => {
    const items = this.reservationsState();
    return {
      all:      items.length,
      [StatutReservation.EnAttente]: items.filter(r => r.statut === StatutReservation.EnAttente).length,
      [StatutReservation.Confirmee]: items.filter(r => r.statut === StatutReservation.Confirmee).length,
      [StatutReservation.Recuperee]: items.filter(r => r.statut === StatutReservation.Recuperee).length,
      [StatutReservation.Refusee]:   items.filter(r => r.statut === StatutReservation.Refusee).length,
      [StatutReservation.Expiree]:   items.filter(r => r.statut === StatutReservation.Expiree).length,
      [StatutReservation.Annulee]:   items.filter(r => r.statut === StatutReservation.Annulee).length,
    };
  });

  // Options de filtre enrichies avec compteurs dynamiques.
  readonly filterOptions = computed(() =>
    ADMIN_RESERVATION_FILTER_OPTIONS.map(option => ({
      value: option.value,
      label: option.label,
      count: option.value === 'all'
        ? this.counts().all
        : (this.counts()[option.value as StatutReservation] ?? 0),
    }))
  );

  // Reservations filtrées par recherche et statut, triées par date décroissante.
  readonly filteredReservations = computed(() => {
    const term   = this.searchState().trim().toLowerCase();
    const filter = this.filterState();

    return [...this.reservationsState()]
      .filter(r => {
        const matchSearch =
          !term ||
          r.id.toLowerCase().includes(term) ||
          r.emailPatient?.toLowerCase().includes(term) ||
          r.pharmacyName.toLowerCase().includes(term) ||
          r.nomPatient.toLowerCase().includes(term);

        const matchFilter = filter === 'all' || r.statut === filter;
        return matchSearch && matchFilter;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  });

  // Charge toutes les reservations depuis le backend.
  loadReservations(): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    this.service
      .getReservations()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(reservations => {
        this.reservationsState.set(reservations);
        this.loadingState.set(false);
      });
  }

  setSearch(value: string): void { this.searchState.set(value); }
  setFilter(value: AdminReservationFilter): void { this.filterState.set(value); }
  clearError(): void { this.errorState.set(null); }
}