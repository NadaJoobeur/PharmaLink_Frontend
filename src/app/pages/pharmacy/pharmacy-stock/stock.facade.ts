import { Injectable, computed, inject, signal } from '@angular/core';
import { StockService } from '../../../../services/stock.service';
import {
  StockAlertItem,
  StockFilter
} from '../../../../models/stock-alerts.model';
import { MedFormValue } from '../../../../models/med-form.model';

@Injectable()
export class StockFacade {
  private readonly stockService = inject(StockService);

  // ----------------------------
  // State
  // ----------------------------
  readonly medications = signal<StockAlertItem[]>([]);
  readonly searchTerm = signal<string>('');
  readonly activeFilter = signal<StockFilter>('all');
  readonly selectedMedication = signal<StockAlertItem | null>(null);

  readonly showDetailModal = signal<boolean>(false);
  readonly showFormModal = signal<boolean>(false);
  readonly showDeleteModal = signal<boolean>(false);
  readonly isNew = signal<boolean>(true);

  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  // ----------------------------
  // Computed
  // ----------------------------
  readonly stockCounts = computed(() => {
    const items = this.medications();

    return {
      all: items.length,
      disponible: items.filter((item) => item.stockLevel === 'disponible').length,
      faible: items.filter((item) => item.stockLevel === 'faible').length,
      rupture: items.filter((item) => item.stockLevel === 'rupture').length
    };
  });

  readonly filteredMedications = computed(() => {
    const items = this.medications();
    const term = this.searchTerm().trim().toLowerCase();
    const filter = this.activeFilter();

    return items.filter((item) => {
      const matchesSearch =
        !term ||
        item.name.toLowerCase().includes(term) ||
        item.dci.toLowerCase().includes(term) ||
        item.laboratoire.toLowerCase().includes(term) ||
        item.forme.toLowerCase().includes(term) ||
        item.dosage.toLowerCase().includes(term);

      const matchesFilter =
        filter === 'all' || item.stockLevel === filter;

      return matchesSearch && matchesFilter;
    });
  });

  readonly hasAlerts = computed(() => {
    const counts = this.stockCounts();
    return counts.faible > 0 || counts.rupture > 0;
  });

  // ----------------------------
  // Data loading
  // ----------------------------
  loadAll(): void {
    this.loading.set(true);
    this.error.set(null);

    this.stockService.getAll().subscribe({
      next: (items) => {
        this.medications.set(items);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger les médicaments.');
        this.loading.set(false);
      }
    });
  }

  refresh(): void {
    this.loadAll();
  }

  // ----------------------------
  // Search / filter actions
  // ----------------------------
  setSearchTerm(term: string): void {
    this.searchTerm.set(term);
  }

  setFilter(filter: StockFilter): void {
    this.activeFilter.set(filter);
  }

  resetFilters(): void {
    this.searchTerm.set('');
    this.activeFilter.set('all');
  }

  // ----------------------------
  // Detail modal actions
  // ----------------------------
  openDetail(item: StockAlertItem): void {
    this.selectedMedication.set(item);
    this.showDetailModal.set(true);
  }

  closeDetail(): void {
    this.showDetailModal.set(false);
  }

  // ----------------------------
  // Form modal actions
  // ----------------------------
  openAdd(): void {
    this.selectedMedication.set(null);
    this.isNew.set(true);
    this.showFormModal.set(true);
  }

  openEdit(item: StockAlertItem): void {
    this.selectedMedication.set(item);
    this.isNew.set(false);

    this.showDetailModal.set(false);
    this.showDeleteModal.set(false);
    this.showFormModal.set(true);
  }

  closeForm(): void {
    this.showFormModal.set(false);
  }

  openDelete(item: StockAlertItem): void {
    this.selectedMedication.set(item);
    this.showDetailModal.set(false);
    this.showFormModal.set(false);
    this.showDeleteModal.set(true);
  }

  closeDelete(): void {
    this.showDeleteModal.set(false);
  }

  // ----------------------------
  // Save actions
  // ----------------------------
  save(payload: MedFormValue): void {
    this.loading.set(true);
    this.error.set(null);

    if (this.isNew()) {
      this.stockService.create(payload).subscribe({
        next: (createdItem) => {
          this.medications.update((items) => [...items, createdItem]);
          this.showFormModal.set(false);
          this.selectedMedication.set(createdItem);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Impossible d’ajouter le médicament.');
          this.loading.set(false);
        }
      });

      return;
    }

    const selected = this.selectedMedication();

    if (!selected) {
      this.error.set('Aucun médicament sélectionné pour la modification.');
      this.loading.set(false);
      return;
    }

    this.stockService.update(selected.id, payload).subscribe({
      next: (updatedItem) => {
        this.medications.update((items) =>
          items.map((item) => (item.id === updatedItem.id ? updatedItem : item))
        );

        this.selectedMedication.set(updatedItem);
        this.showFormModal.set(false);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de modifier le médicament.');
        this.loading.set(false);
      }
    });
  }

  // ----------------------------
  // Optional future action
  // ----------------------------
  deleteSelected(): void {
    const selected = this.selectedMedication();

    if (!selected) {
      this.error.set('Aucun médicament sélectionné pour la suppression.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.stockService.delete(selected.id).subscribe({
      next: () => {
        this.medications.update((items) =>
          items.filter((item) => item.id !== selected.id)
        );

        this.selectedMedication.set(null);
        this.showDetailModal.set(false);
        this.showFormModal.set(false);
        this.showDeleteModal.set(false);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de supprimer le médicament.');
        this.loading.set(false);
      }
    });
  }
}