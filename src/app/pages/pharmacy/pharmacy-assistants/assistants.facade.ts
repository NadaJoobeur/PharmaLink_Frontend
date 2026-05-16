import { Injectable, computed, inject, signal } from '@angular/core';
import { Assistant } from '../../../../core/pharmacy/assistants/models/assistant.model';
import { AssistantFormValue } from '../../../../core/pharmacy/assistants/models/assistant-form.model';
import { AssistantService } from '../../../../core/pharmacy/assistants/services/assistant.service';

// Gere l'etat local de la page assistants et orchestre les appels backend.
@Injectable()
export class AssistantsFacade {

  private readonly assistantService = inject(AssistantService);

  private readonly _assistants = signal<Assistant[]>([]);
  private readonly _selectedAssistant = signal<Assistant | null>(null);
  private readonly _showAddModal = signal(false);
  private readonly _showEditModal = signal(false);
  private readonly _showDeleteModal = signal(false);
  private readonly _isLoading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _success = signal<string | null>(null);

  readonly assistants = this._assistants.asReadonly();
  readonly selectedAssistant = this._selectedAssistant.asReadonly();
  readonly showAddModal = this._showAddModal.asReadonly();
  readonly showEditModal = this._showEditModal.asReadonly();
  readonly showDeleteModal = this._showDeleteModal.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly success = this._success.asReadonly();

  readonly totalCount = computed(() => this._assistants().length);
  readonly activeCount = computed(() =>
    this._assistants().filter((assistant) => assistant.status === 'ACTIF').length
  );
  readonly isEmpty = computed(() => this._assistants().length === 0);

  readonly selectedName = computed(() => {
    const assistant = this._selectedAssistant();
    return assistant ? `${assistant.prenom} ${assistant.nom}` : '';
  });

  // Charge tous les assistants de la pharmacie, y compris ceux en attente d'activation.
  loadAll(): void {
    this._isLoading.set(true);
    this._error.set(null);

    this.assistantService.getAll().subscribe({
      next: (items) => {
        this._assistants.set(items);
        this._isLoading.set(false);
      },
      error: (err) => {
        this._error.set(err?.error?.message || 'Impossible de charger les assistants.');
        this._isLoading.set(false);
      },
    });
  }

  // Ouvre le modal d'ajout et reinitialise les messages precedents.
  openAdd(): void {
    this._error.set(null);
    this._success.set(null);
    this._selectedAssistant.set(null);
    this._showAddModal.set(true);
  }

  // Ferme le modal d'ajout.
  closeAdd(): void {
    this._showAddModal.set(false);
    this._selectedAssistant.set(null);
  }

  // Ouvre le modal de modification pour un assistant de la pharmacie.
  openEdit(assistant: Assistant): void {
    this._error.set(null);
    this._success.set(null);

    this._selectedAssistant.set(assistant);
    this._showEditModal.set(true);
  }

  // Ferme le modal de modification.
  closeEdit(): void {
    this._showEditModal.set(false);
    this._selectedAssistant.set(null);
  }

  // Ouvre la confirmation de suppression.
  openDelete(assistant: Assistant): void {
    this._error.set(null);
    this._success.set(null);
    this._selectedAssistant.set(assistant);
    this._showDeleteModal.set(true);
  }

  // Ferme la confirmation de suppression.
  closeDelete(): void {
    this._showDeleteModal.set(false);
    this._selectedAssistant.set(null);
  }

  // Efface les messages d'erreur et de succes.
  clearFeedback(): void {
    this._error.set(null);
    this._success.set(null);
  }

  // Cree un assistant ou met a jour les informations metier de l assistant selectionne.
  save(value: AssistantFormValue): void {
    const selected = this._selectedAssistant();
    const isNew = !selected;

    this._error.set(null);
    this._success.set(null);

    if (isNew) {
      this._isLoading.set(true);

      this.assistantService.create(value).subscribe({
        next: (response) => {
          this._success.set(response.message);
          this.closeAdd();
          this.loadAll();
        },
        error: (err) => {
          this._isLoading.set(false);
          this._error.set(err?.error?.message || "Erreur lors de la création de l'assistant.");
        },
      });

      return;
    }

    this._isLoading.set(true);

    this.assistantService.update(selected.id, value).subscribe({
      next: (updatedAssistant) => {
        this._assistants.update((items) =>
          items.map((assistant) =>
            assistant.id === updatedAssistant.id ? updatedAssistant : assistant
          )
        );
        this._success.set(
          updatedAssistant.status === 'ACTIF'
            ? 'Assistant réactivé avec succès.'
            : 'Assistant suspendu avec succès.'
        );
        this._success.set('Assistant mis a jour avec succes.');
        this._isLoading.set(false);
        this.closeEdit();
      },
      error: (err) => {
        this._isLoading.set(false);
        this._error.set(err?.error?.message || "Erreur lors de la mise à jour du statut de l'assistant.");
        this._error.set(err?.error?.message || 'Erreur lors de la mise a jour de l assistant.');
      },
    });
  }

  // Supprime l assistant selectionne puis nettoie la liste locale.
  confirmDelete(): void {
    const selected = this._selectedAssistant();

    if (!selected) {
      this._error.set('Aucun assistant selectionne pour la suppression.');
      return;
    }

    this._error.set(null);
    this._success.set(null);
    this._isLoading.set(true);

    this.assistantService.delete(selected.id).subscribe({
      next: (response) => {
        this._assistants.update((items) =>
          items.filter((assistant) => assistant.id !== selected.id)
        );
        this._success.set(response.message);
        this._isLoading.set(false);
        this.closeDelete();
      },
      error: (err) => {
        this._isLoading.set(false);
        this._error.set(err?.error?.message || 'Erreur lors de la suppression de l assistant.');
      },
    });
  }
}

