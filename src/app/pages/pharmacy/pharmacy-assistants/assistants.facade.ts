import { Injectable, computed, inject, signal } from '@angular/core';
import { Assistant } from '../../../models/assistant.model';
import { AssistantFormValue } from '../../../models/assistant-form.model';
import { AssistantService } from '../../../services/assistant.service';

@Injectable()
export class AssistantsFacade {

  private readonly assistantService = inject(AssistantService);

  // ── Signals privés ────────────────────────────────────────────────────────
  private readonly _assistants       = signal<Assistant[]>([]);
  private readonly _selectedAssistant = signal<Assistant | null>(null);
  private readonly _showAddModal     = signal(false);
  private readonly _showEditModal    = signal(false);
  private readonly _showDeleteModal  = signal(false);
  private readonly _isLoading        = signal(false);
  private readonly _error            = signal<string | null>(null);

  // ── Signals publics ───────────────────────────────────────────────────────
  readonly assistants        = this._assistants.asReadonly();
  readonly selectedAssistant = this._selectedAssistant.asReadonly();
  readonly showAddModal      = this._showAddModal.asReadonly();
  readonly showEditModal     = this._showEditModal.asReadonly();
  readonly showDeleteModal   = this._showDeleteModal.asReadonly();
  readonly isLoading         = this._isLoading.asReadonly();
  readonly error             = this._error.asReadonly();

  // ── Computed ──────────────────────────────────────────────────────────────
  readonly totalCount  = computed(() => this._assistants().length);
  readonly activeCount = computed(() => this._assistants().filter(a => a.isActive).length);
  readonly isEmpty     = computed(() => this._assistants().length === 0);

  readonly selectedName = computed(() => {
    const a = this._selectedAssistant();
    return a ? `${a.prenom} ${a.nom}` : '';
  });

  // ── Chargement ────────────────────────────────────────────────────────────
  loadAll(): void {
    this._isLoading.set(true);
    this._error.set(null);

    this.assistantService.getAll().subscribe({
      next: (data) => {
        this._assistants.set(data);
        this._isLoading.set(false);
      },
      error: (err: Error) => {
        this._error.set(err.message);
        this._isLoading.set(false);
      },
    });
  }

  // ── Modals ────────────────────────────────────────────────────────────────
  openAdd(): void {
    this._selectedAssistant.set(null);
    this._showAddModal.set(true);
  }

  closeAdd(): void {
    this._showAddModal.set(false);
    this._selectedAssistant.set(null);
  }

  openEdit(assistant: Assistant): void {
    this._selectedAssistant.set(assistant);
    this._showEditModal.set(true);
  }

  closeEdit(): void {
    this._showEditModal.set(false);
    this._selectedAssistant.set(null);
  }

  openDelete(assistant: Assistant): void {
    this._selectedAssistant.set(assistant);
    this._showDeleteModal.set(true);
  }

  closeDelete(): void {
    this._showDeleteModal.set(false);
    this._selectedAssistant.set(null);
  }

  // ── Actions ───────────────────────────────────────────────────────────────
  save(value: AssistantFormValue): void {
    const selected = this._selectedAssistant();
    const isNew    = !selected;

    if (isNew) {
      this.assistantService.create(value).subscribe({
        next: (created) => {
          this._assistants.update(list => [...list, created]);
          this.closeAdd();
        },
        error: (err: Error) => this._error.set(err.message),
      });
    } else {
      this.assistantService.update(selected.id, value).subscribe({
        next: (updated) => {
          this._assistants.update(list =>
            list.map(a => a.id === updated.id ? updated : a)
          );
          this.closeEdit();
        },
        error: (err: Error) => this._error.set(err.message),
      });
    }
  }

  toggleActive(assistant: Assistant): void {
    this.assistantService.toggleActive(assistant.id).subscribe({
      next: (updated) => {
        this._assistants.update(list =>
          list.map(a => a.id === updated.id ? updated : a)
        );
      },
      error: (err: Error) => this._error.set(err.message),
    });
  }

  confirmDelete(): void {
    const selected = this._selectedAssistant();
    if (!selected) return;

    this.assistantService.delete(selected.id).subscribe({
      next: () => {
        this._assistants.update(list => list.filter(a => a.id !== selected.id));
        this.closeDelete();
      },
      error: (err: Error) => this._error.set(err.message),
    });
  }
}