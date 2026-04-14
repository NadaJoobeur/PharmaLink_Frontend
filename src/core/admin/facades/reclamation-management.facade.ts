import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import {
  ADMIN_RECLAMATION_SOURCE_FILTER_OPTIONS,
  ADMIN_RECLAMATION_STATUS_FILTER_OPTIONS,
  AdminReclamation,
  AdminReclamationResponsePayload,
  ReclamationSourceFilter,
  ReclamationStatusFilter
} from '../models/reclamation-management.model';
import { ReclamationManagementService } from '../services/reclamation-management.service';

interface ReclamationTreatmentState {
  readonly open: boolean;
  readonly reclamationId: string | null;
}

@Injectable({ providedIn: 'root' })
export class ReclamationManagementFacade {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(ReclamationManagementService);

  private readonly reclamationsState = signal<ReadonlyArray<AdminReclamation>>([]);
  private readonly searchState = signal<string>('');
  private readonly statusFilterState = signal<ReclamationStatusFilter>('all');
  private readonly roleFilterState = signal<ReclamationSourceFilter>('all');
  private readonly loadingState = signal<boolean>(false);
  private readonly errorState = signal<string | null>(null);
  private readonly successState = signal<string | null>(null);
  private readonly treatmentState = signal<ReclamationTreatmentState>({ open: false, reclamationId: null });

  readonly reclamations = computed(() => this.reclamationsState());
  readonly search = computed(() => this.searchState());
  readonly statusFilter = computed(() => this.statusFilterState());
  readonly roleFilter = computed(() => this.roleFilterState());
  readonly loading = computed(() => this.loadingState());
  readonly error = computed(() => this.errorState());
  readonly success = computed(() => this.successState());
  readonly treatment = computed(() => this.treatmentState());

  readonly selectedReclamation = computed(() => {
    const targetId = this.treatmentState().reclamationId;

    if (!targetId) {
      return null;
    }

    return this.reclamationsState().find((item) => item.id === targetId) ?? null;
  });

  readonly statusCounts = computed(() => {
    const reclamations = this.reclamationsState();

    return {
      all: reclamations.length,
      nouvelle: reclamations.filter((item) => item.status === 'nouvelle').length,
      en_cours: reclamations.filter((item) => item.status === 'en_cours').length,
      traitee: reclamations.filter((item) => item.status === 'traitee').length
    };
  });

  readonly roleCounts = computed(() => {
    const reclamations = this.reclamationsState();

    return {
      all: reclamations.length,
      patient: reclamations.filter((item) => item.sourceRole === 'patient').length,
      pharmacien: reclamations.filter((item) => item.sourceRole === 'pharmacien').length,
      assistant: reclamations.filter((item) => item.sourceRole === 'assistant').length
    };
  });

  readonly statusFilterOptions = computed(() =>
    ADMIN_RECLAMATION_STATUS_FILTER_OPTIONS.map((option) => ({
      value: option.value,
      label: option.label,
      count: option.value === 'all' ? this.statusCounts().all : this.statusCounts()[option.value]
    }))
  );

  readonly roleFilterOptions = computed(() =>
    ADMIN_RECLAMATION_SOURCE_FILTER_OPTIONS.map((option) => ({
      value: option.value,
      label: option.label,
      count: option.value === 'all' ? this.roleCounts().all : this.roleCounts()[option.value]
    }))
  );

  readonly filteredReclamations = computed(() => {
    const search = this.searchState().trim().toLowerCase();
    const statusFilter = this.statusFilterState();
    const roleFilter = this.roleFilterState();

    const filtered = this.reclamationsState().filter((reclamation) => {
      const matchesSearch =
        !search ||
        reclamation.id.toLowerCase().includes(search) ||
        reclamation.senderName.toLowerCase().includes(search) ||
        reclamation.senderEmail.toLowerCase().includes(search) ||
        reclamation.claimType.toLowerCase().includes(search) ||
        reclamation.pharmacyName.toLowerCase().includes(search);

      const matchesStatus = statusFilter === 'all' || reclamation.status === statusFilter;
      const matchesRole = roleFilter === 'all' || reclamation.sourceRole === roleFilter;

      return matchesSearch && matchesStatus && matchesRole;
    });

    return [...filtered].sort((first, second) =>
      new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime()
    );
  });

  loadReclamations(): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    this.service
      .getReclamations()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((reclamations) => {
        this.reclamationsState.set(reclamations);
        this.loadingState.set(false);
      });
  }

  setSearch(value: string): void {
    this.searchState.set(value);
  }

  setStatusFilter(value: ReclamationStatusFilter): void {
    this.statusFilterState.set(value);
  }

  setRoleFilter(value: ReclamationSourceFilter): void {
    this.roleFilterState.set(value);
  }

  openTreatment(reclamationId: string): void {
    this.treatmentState.set({ open: true, reclamationId });
  }

  closeTreatment(): void {
    this.treatmentState.set({ open: false, reclamationId: null });
  }

  submitResponse(payload: AdminReclamationResponsePayload): void {
    const reclamationId = this.treatmentState().reclamationId;

    if (!reclamationId) {
      return;
    }

    this.loadingState.set(true);
    this.errorState.set(null);

    this.service
      .submitResponse(reclamationId, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((updatedReclamation) => {
        this.loadingState.set(false);

        if (!updatedReclamation) {
          this.errorState.set('Impossible de soumettre une reponse pour cette reclamation.');
          return;
        }

        this.reclamationsState.update((reclamations) =>
          reclamations.map((item) => (item.id === updatedReclamation.id ? updatedReclamation : item))
        );

        this.closeTreatment();
        this.successState.set('Reclamation traitee avec succes.');
      });
  }

  clearSuccess(): void {
    this.successState.set(null);
  }
}
