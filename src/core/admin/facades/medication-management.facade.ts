import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, forkJoin, of } from 'rxjs';

import {
  ADMIN_MEDICATION_FILTER_OPTIONS,
  AdminMedication,
  AdminMedicationFilter,
  AdminMedicationPayload,
  AdminMedicationPharmacyOption
} from '../models/medication-management.model';
import { MedicationManagementService } from '../services/medication-management.service';

interface MedicationFormState {
  readonly open: boolean;
  readonly mode: 'create' | 'edit';
  readonly medicationId: string | null;
}

interface MedicationDeleteState {
  readonly open: boolean;
  readonly medicationId: string | null;
}

@Injectable({ providedIn: 'root' })
export class MedicationManagementFacade {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(MedicationManagementService);

  private readonly medicationsState = signal<ReadonlyArray<AdminMedication>>([]);
  private readonly pharmaciesState = signal<ReadonlyArray<AdminMedicationPharmacyOption>>([]);
  private readonly searchState = signal<string>('');
  private readonly filterState = signal<AdminMedicationFilter>('all');
  private readonly loadingState = signal<boolean>(false);
  private readonly errorState = signal<string | null>(null);
  private readonly successState = signal<string | null>(null);
  private readonly formState = signal<MedicationFormState>({
    open: false,
    mode: 'create',
    medicationId: null
  });
  private readonly deleteState = signal<MedicationDeleteState>({
    open: false,
    medicationId: null
  });

  readonly medications = computed(() => this.medicationsState());
  readonly pharmacies = computed(() => this.pharmaciesState());
  readonly search = computed(() => this.searchState());
  readonly filter = computed(() => this.filterState());
  readonly loading = computed(() => this.loadingState());
  readonly error = computed(() => this.errorState());
  readonly success = computed(() => this.successState());
  readonly form = computed(() => this.formState());
  readonly deleteConfirm = computed(() => this.deleteState());

  readonly counts = computed(() => {
    const medications = this.medicationsState();

    return {
      all: medications.length,
      disponible: medications.filter((item) => item.stockLevel === 'disponible').length,
      faible: medications.filter((item) => item.stockLevel === 'faible').length,
      rupture: medications.filter((item) => item.stockLevel === 'rupture').length
    };
  });

  readonly filterOptions = computed(() =>
    ADMIN_MEDICATION_FILTER_OPTIONS.map((option) => ({
      value: option.value,
      label: option.label,
      count: option.value === 'all' ? this.counts().all : this.counts()[option.value]
    }))
  );

  readonly selectedMedication = computed(() => {
    const id = this.formState().medicationId ?? this.deleteState().medicationId;

    if (!id) {
      return null;
    }

    return this.medicationsState().find((item) => item.id === id) ?? null;
  });

  readonly filteredMedications = computed(() => {
    const term = this.searchState().trim().toLowerCase();
    const filter = this.filterState();

    const filtered = this.medicationsState().filter((item) => {
      const matchesSearch =
        !term ||
        item.id.toLowerCase().includes(term) ||
        item.name.toLowerCase().includes(term) ||
        item.dci.toLowerCase().includes(term) ||
        item.pharmacyName.toLowerCase().includes(term) ||
        item.laboratoire.toLowerCase().includes(term);

      const matchesFilter = filter === 'all' || item.stockLevel === filter;

      return matchesSearch && matchesFilter;
    });

    return [...filtered].sort(
      (first, second) =>
        new Date(second.updatedAt).getTime() - new Date(first.updatedAt).getTime()
    );
  });

  loadData(): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    forkJoin({
      medications: this.service.getMedications(),
      pharmacies: this.service.getPharmacies().pipe(
        catchError((error: unknown) => {
          this.errorState.set(this.toPharmacyLoadWarningMessage(error));
          return of([]);
        })
      )
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ medications, pharmacies }) => {
          this.medicationsState.set(medications);
          this.pharmaciesState.set(pharmacies);
          this.loadingState.set(false);
        },
        error: (error: unknown) => {
          this.loadingState.set(false);
          this.medicationsState.set([]);
          this.pharmaciesState.set([]);
          this.errorState.set(this.toLoadErrorMessage(error));
        }
      });
  }

  setSearch(value: string): void {
    this.searchState.set(value);
  }

  setFilter(value: AdminMedicationFilter): void {
    this.filterState.set(value);
  }

  openCreateModal(): void {
    this.formState.set({ open: true, mode: 'create', medicationId: null });
  }

  openEditModal(medicationId: string): void {
    this.formState.set({ open: true, mode: 'edit', medicationId });
  }

  closeFormModal(): void {
    this.formState.set({ open: false, mode: 'create', medicationId: null });
  }

  saveMedication(payload: AdminMedicationPayload): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    const formState = this.formState();

    if (formState.mode === 'create') {
      this.service
        .createMedication(payload)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (createdMedication) => {
            this.loadingState.set(false);
            this.medicationsState.update((medications) => [...medications, createdMedication]);
            this.closeFormModal();
            this.successState.set('Médicament ajouté avec succès.');
          },
          error: (error: unknown) => {
            this.loadingState.set(false);
            this.errorState.set(this.toActionErrorMessage(error, 'Impossible de creer le médicament.'));
          }
        });

      return;
    }

    const targetMedicationId = formState.medicationId;

    if (!targetMedicationId) {
      this.loadingState.set(false);
      this.errorState.set('Aucun medicament selectionne pour la modification.');
      return;
    }

    this.service
      .updateMedication(targetMedicationId, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updatedMedication) => {
          this.loadingState.set(false);
          this.medicationsState.update((medications) =>
            medications.map((item) => (item.id === updatedMedication.id ? updatedMedication : item))
          );
          this.closeFormModal();
          this.successState.set('Médicament modifié avec succès.');
        },
        error: (error: unknown) => {
          this.loadingState.set(false);
          this.errorState.set(this.toActionErrorMessage(error, 'Impossible de modifier le médicament.'));
        }
      });
  }

  openDeleteConfirm(medicationId: string): void {
    this.deleteState.set({ open: true, medicationId });
  }

  closeDeleteConfirm(): void {
    this.deleteState.set({ open: false, medicationId: null });
  }

  deleteMedication(): void {
    const selectedMedication = this.selectedMedication();

    if (!selectedMedication) {
      this.errorState.set('Aucun medicament selectionne pour la suppression.');
      return;
    }

    this.loadingState.set(true);
    this.errorState.set(null);

    this.service
      .deleteMedication(selectedMedication.stockId, selectedMedication.pharmacyId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.loadingState.set(false);
          this.medicationsState.update((medications) =>
            medications.filter((item) => item.id !== selectedMedication.id)
          );
          this.closeDeleteConfirm();
          this.successState.set('Médicament supprimé avec succès.');
        },
        error: (error: unknown) => {
          this.loadingState.set(false);
          this.errorState.set(this.toActionErrorMessage(error, 'Impossible de supprimer le médicament.'));
        }
      });
  }

  clearSuccess(): void {
    this.successState.set(null);
  }

  clearError(): void {
    this.errorState.set(null);
  }

  private toLoadErrorMessage(error: unknown): string {
    if (error instanceof Error && error.message.trim().length > 0) {
      return error.message;
    }

    return 'Impossible de charger les médicaments admin.';
  }

  private toPharmacyLoadWarningMessage(error: unknown): string {
    if (error instanceof Error && error.message.trim().length > 0) {
      return `Medicaments charges, mais ${error.message.toLowerCase()}`;
    }

    return 'Medicaments charges, mais impossible de charger la liste des pharmacies.';
  }

  private toActionErrorMessage(error: unknown, fallback: string): string {
    if (error instanceof Error && error.message.trim().length > 0) {
      return error.message;
    }

    return fallback;
  }
}

