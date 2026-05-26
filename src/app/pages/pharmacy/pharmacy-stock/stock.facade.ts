import { Injectable, computed, inject, signal } from '@angular/core';
import { StockFormValue } from '../../../../core/pharmacy/stock/models/stock-form.model';
import {
  StockAlertItem,
  StockFilter
} from '../../../../core/pharmacy/stock/models/stock.model';
import { PharmacyStockService } from '../../../../core/pharmacy/stock/services/pharmacy-stock.service';

// Facade gerant l etat et les actions de la page stock pharmacie.
@Injectable()
export class StockFacade {
  private readonly stockService = inject(PharmacyStockService);
  private feedbackTimer: ReturnType<typeof setTimeout> | null = null;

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
  readonly feedbackMessage = signal<string | null>(null);
  readonly feedbackTone = signal<'success' | 'danger'>('success');

  // Calcule les compteurs affiches dans les filtres de stock.
  readonly stockCounts = computed(() => {
    const items = this.medications();

    return {
      all: items.length,
      disponible: items.filter((item) => item.stockLevel === 'disponible').length,
      faible: items.filter((item) => item.stockLevel === 'faible').length,
      rupture: items.filter((item) => item.stockLevel === 'rupture').length
    };
  });

  // Filtre la liste selon la recherche et le niveau de stock selectionne.
  readonly filteredMedications = computed(() => {
    const items = this.medications();
    const term = this.normalizeSearchTerm(this.searchTerm());
    const filter = this.activeFilter();

    return items.filter((item) => {
      const matchesSearch =
        !term ||
        [
          item.name,
          item.dci,
          item.laboratoire,
          item.forme,
          item.dosage,
          item.dosageAmount,
          item.dosageUnit
        ].some((value) => this.normalizeSearchTerm(value).includes(term));

      const matchesFilter =
        filter === 'all' || item.stockLevel === filter;

      return matchesSearch && matchesFilter;
    });
  });

  // Indique si la liste contient au moins une alerte de stock.
  readonly hasAlerts = computed(() => {
    const counts = this.stockCounts();
    return counts.faible > 0 || counts.rupture > 0;
  });

  // Charge tous les stocks de la pharmacie connectee.
  loadAll(): void {
    this.loading.set(true);
    this.error.set(null);

    this.stockService.getAll().subscribe({
      next: (items) => {
        this.medications.set(items);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(this.toUiError(error, 'Impossible de charger les médicaments.'));
        this.loading.set(false);
      }
    });
  }

  // Recharge la liste complete du stock.
  refresh(): void {
    this.loadAll();
  }

  // Met a jour le terme de recherche saisi par l utilisateur.
  setSearchTerm(term: string): void {
    this.searchTerm.set(term);
  }

  // Met a jour le filtre actif de la liste.
  setFilter(filter: StockFilter): void {
    this.activeFilter.set(filter);
  }

  // Reinitialise tous les filtres de la page.
  resetFilters(): void {
    this.searchTerm.set('');
    this.activeFilter.set('all');
  }

  // Ouvre le modal de detail pour le médicament selectionne.
  openDetail(item: StockAlertItem): void {
    this.selectedMedication.set(item);
    this.showDetailModal.set(true);
  }

  // Ferme le modal de detail.
  closeDetail(): void {
    this.showDetailModal.set(false);
  }

  // Ouvre le modal d ajout de stock.
  openAdd(): void {
    this.selectedMedication.set(null);
    this.isNew.set(true);
    this.showFormModal.set(true);
  }

  // Ouvre le modal de modification pour le stock selectionne.
  openEdit(item: StockAlertItem): void {
    this.selectedMedication.set(item);
    this.isNew.set(false);
    this.showDetailModal.set(false);
    this.showDeleteModal.set(false);
    this.showFormModal.set(true);
  }

  // Ferme le modal de formulaire.
  closeForm(): void {
    this.showFormModal.set(false);
  }

  // Ouvre le modal de suppression pour le stock selectionne.
  openDelete(item: StockAlertItem): void {
    this.selectedMedication.set(item);
    this.showDetailModal.set(false);
    this.showFormModal.set(false);
    this.showDeleteModal.set(true);
  }

  // Ferme le modal de suppression.
  closeDelete(): void {
    this.showDeleteModal.set(false);
  }

  // Cree ou met a jour un stock selon le mode courant du formulaire.
  save(payload: StockFormValue): void {
    this.loading.set(true);
    this.error.set(null);

    if (this.isNew()) {
      this.stockService.create(payload).subscribe({
        next: (createdItem) => {
          this.medications.update((items) => [...items, createdItem]);
          this.showFormModal.set(false);
          this.selectedMedication.set(createdItem);
          this.loading.set(false);
          this.showFeedback('Le nouveau stock a été enregistré avec succès.', 'success');
        },
        error: (error: unknown) => {
          this.error.set(this.toUiError(error, "Impossible d'ajouter le médicament."));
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
        this.showFeedback(`Le stock de ${updatedItem.name} a été modifié avec succès.`, 'success');
      },
      error: (error: unknown) => {
        this.error.set(this.toUiError(error, 'Impossible de modifier le stock.'));
        this.loading.set(false);
      }
    });
  }

  // Supprime le stock selectionne puis met a jour la liste locale.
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
        const deletedName = selected.name;

        this.medications.update((items) =>
          items.filter((item) => item.id !== selected.id)
        );

        this.selectedMedication.set(null);
        this.showDetailModal.set(false);
        this.showFormModal.set(false);
        this.showDeleteModal.set(false);
        this.loading.set(false);
        this.showFeedback(`Le stock de ${deletedName} a été supprimé avec succès.`, 'danger');
      },
      error: (error: unknown) => {
        this.error.set(this.toUiError(error, 'Impossible de supprimer le stock.'));
        this.loading.set(false);
      }
    });
  }

  // Ferme manuellement le popup de feedback.
  clearFeedback(): void {
    this.feedbackMessage.set(null);

    if (this.feedbackTimer) {
      clearTimeout(this.feedbackTimer);
      this.feedbackTimer = null;
    }
  }

  // Affiche un popup de feedback pendant quelques secondes.
  private showFeedback(message: string, tone: 'success' | 'danger'): void {
    this.clearFeedback();
    this.feedbackTone.set(tone);
    this.feedbackMessage.set(message);
    this.feedbackTimer = setTimeout(() => {
      this.feedbackMessage.set(null);
      this.feedbackTimer = null;
    }, 3200);
  }

  // Convertit une erreur inconnue en message affichable par l interface.
  private toUiError(error: unknown, fallback: string): string {
    return error instanceof Error && error.message.trim().length > 0
      ? error.message
      : fallback;
  }

  // Normalise le texte de recherche pour accepter les accents, la casse et les champs vides.
  private normalizeSearchTerm(value: string | null | undefined): string {
    if (typeof value !== 'string') {
      return '';
    }

    return value
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }
}

