import { Injectable, computed, inject, signal } from '@angular/core';
import { Assistant } from '../../../../core/pharmacy/assistants/models/assistant.model';
import { AssistantFormValue } from '../../../../core/pharmacy/assistants/models/assistant-form.model';
import { AssistantService } from '../../../../core/pharmacy/assistants/services/assistant.service';

// Gère l'état local de la page assistants et orchestre les appels backend.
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
    this._assistants().filter((assistant) => assistant.status === 'ACTIVE').length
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

  // Ouvre le modal d'ajout et réinitialise les messages précédents.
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

  // Ouvre le modal de modification.
  openEdit(assistant: Assistant): void {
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
    this._selectedAssistant.set(assistant);
    this._showDeleteModal.set(true);
  }

  // Ferme la confirmation de suppression.
  closeDelete(): void {
    this._showDeleteModal.set(false);
    this._selectedAssistant.set(null);
  }

  // Efface les messages d'erreur et de succès.
  clearFeedback(): void {
    this._error.set(null);
    this._success.set(null);
  }

  // En création, envoie l'invitation puis recharge la liste pour afficher l'assistant en attente.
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
          this._error.set(err?.error?.message || 'Erreur lors de la creation de l assistant.');
        },
      });

      return;
    }

    this._error.set('La modification assistant sera branchee dans une etape suivante.');
  }

  // Garde la place pour une future activation ou suspension manuelle.
  toggleActive(): void {
    this._error.set('L activation/desactivation sera branchee dans une etape suivante.');
  }

  // Garde la place pour une future suppression assistant.
  confirmDelete(): void {
    this._error.set('La suppression assistant sera branchee dans une etape suivante.');
  }
}