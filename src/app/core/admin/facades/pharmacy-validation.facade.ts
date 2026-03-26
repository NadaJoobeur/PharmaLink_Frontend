import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { timer } from 'rxjs';

import { PharmacyStatus, Pharmacy } from '../models/pharmacy.model';
import { PharmacyValidationService } from '../services/pharmacy-validation.service';

export type PharmacyFilter = PharmacyStatus | 'all';

@Injectable({ providedIn: 'root' })
export class PharmacyValidationFacade {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(PharmacyValidationService);

  private readonly pharmaciesState = signal<ReadonlyArray<Pharmacy>>([]);
  private readonly searchState = signal<string>('');
  private readonly statusFilterState = signal<PharmacyFilter>('all');
  private readonly selectedPharmacyState = signal<Pharmacy | null>(null);
  private readonly rejectModalState = signal<boolean>(false);
  private readonly rejectReasonState = signal<string>('');
  private readonly actionMessageState = signal<string>('');
  private readonly loadingState = signal<boolean>(false);
  private readonly errorState = signal<string | null>(null);

  readonly pharmacies = computed(() => this.pharmaciesState());
  readonly search = computed(() => this.searchState());
  readonly statusFilter = computed(() => this.statusFilterState());
  readonly selectedPharmacy = computed(() => this.selectedPharmacyState());
  readonly showRejectModal = computed(() => this.rejectModalState());
  readonly rejectReason = computed(() => this.rejectReasonState());
  readonly actionMessage = computed(() => this.actionMessageState());
  readonly loading = computed(() => this.loadingState());
  readonly error = computed(() => this.errorState());

  readonly filteredPharmacies = computed(() => {
    const normalizedSearch = this.searchState().toLowerCase().trim();
    const statusFilter = this.statusFilterState();

    return this.pharmaciesState().filter((pharmacy) => {
      const matchSearch =
        pharmacy.name.toLowerCase().includes(normalizedSearch) ||
        pharmacy.city.toLowerCase().includes(normalizedSearch) ||
        pharmacy.owner.toLowerCase().includes(normalizedSearch);
      const matchStatus = statusFilter === 'all' || pharmacy.status === statusFilter;

      return matchSearch && matchStatus;
    });
  });

  readonly statusCounts = computed(() => {
    const pharmacies = this.pharmaciesState();
    return {
      all: pharmacies.length,
      pending: pharmacies.filter((pharmacy) => pharmacy.status === 'pending').length,
      approved: pharmacies.filter((pharmacy) => pharmacy.status === 'approved').length,
      rejected: pharmacies.filter((pharmacy) => pharmacy.status === 'rejected').length
    };
  });

  loadPharmacies(): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    this.service.getPharmacies().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (pharmacies) => {
        this.pharmaciesState.set(pharmacies);
        this.loadingState.set(false);
      },
      error: () => {
        this.loadingState.set(false);
        this.errorState.set('Impossible de charger les pharmacies.');
      }
    });
  }

  setSearch(value: string): void {
    this.searchState.set(value);
  }

  setStatusFilter(filter: PharmacyFilter): void {
    this.statusFilterState.set(filter);
  }

  selectPharmacy(pharmacy: Pharmacy | null): void {
    this.selectedPharmacyState.set(pharmacy);
  }

  openRejectModal(): void {
    this.rejectModalState.set(true);
  }

  closeRejectModal(): void {
    this.rejectModalState.set(false);
  }

  setRejectReason(reason: string): void {
    this.rejectReasonState.set(reason);
  }

  approvePharmacy(id: string): void {
    this.loadingState.set(true);

    this.service.approvePharmacy(this.pharmaciesState(), id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (pharmacies) => {
        this.pharmaciesState.set(pharmacies);
        this.selectedPharmacyState.set(null);
        this.rejectModalState.set(false);
        this.rejectReasonState.set('');
        this.loadingState.set(false);
        this.setActionMessage('Pharmacie approuvée avec succès');
      },
      error: () => {
        this.loadingState.set(false);
        this.errorState.set('Erreur lors de la validation de la pharmacie.');
      }
    });
  }

  rejectPharmacy(id: string): void {
    this.loadingState.set(true);

    this.service.rejectPharmacy(this.pharmaciesState(), id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (pharmacies) => {
        this.pharmaciesState.set(pharmacies);
        this.selectedPharmacyState.set(null);
        this.rejectModalState.set(false);
        this.rejectReasonState.set('');
        this.loadingState.set(false);
        this.setActionMessage('Pharmacie rejetee');
      },
      error: () => {
        this.loadingState.set(false);
        this.errorState.set('Erreur lors du rejet de la pharmacie.');
      }
    });
  }

  private setActionMessage(message: string): void {
    this.actionMessageState.set(message);
    timer(3000).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.actionMessageState.set(''));
  }
}
