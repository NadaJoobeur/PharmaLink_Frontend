import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { timer } from 'rxjs';

import { DEFAULT_DOCUMENT_READ_STATE } from '../constants/pharmacy-validation.constants';
import {
  EditablePharmacyStatus,
  PHARMACY_EDITABLE_STATUSES,
  PharmacyDocumentReadState,
  PharmacyDocumentType,
  PharmacyDocumentViewerState,
  PharmacyFilter,
  PharmacyStatusCount
} from '../models/pharmacy-validation.model';
import { Pharmacy } from '../models/pharmacy.model';
import { PharmacyValidationService } from '../services/pharmacy-validation.service';

// Ce fichier centralise l etat et les actions de la page admin des pharmacies.
@Injectable({ providedIn: 'root' })
export class PharmacyValidationFacade {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(PharmacyValidationService);

  private readonly pharmaciesState = signal<ReadonlyArray<Pharmacy>>([]);
  private readonly searchState = signal<string>('');
  private readonly statusFilterState = signal<PharmacyFilter>('all');
  private readonly focusedPharmacyIdState = signal<string | null>(null);
  private readonly selectedPharmacyState = signal<Pharmacy | null>(null);
  private readonly docReadStatesState = signal<Record<string, PharmacyDocumentReadState>>({});
  private readonly viewerState = signal<PharmacyDocumentViewerState | null>(null);
  private readonly showApproveConfirmState = signal<boolean>(false);
  private readonly showRejectConfirmState = signal<boolean>(false);
  private readonly selectedRejectReasonsState = signal<ReadonlyArray<string>>([]);
  private readonly customRejectReasonState = signal<string>('');
  private readonly actionMessageState = signal<string>('');
  private readonly loadingState = signal<boolean>(false);
  private readonly errorState = signal<string | null>(null);
  private readonly editModeState = signal<boolean>(false);
  private readonly editableStatusState = signal<EditablePharmacyStatus>('ACTIVE');

  private readonly documentUrlState = signal<string | null>(null);
  private readonly documentLoadingState = signal<boolean>(false);
  private readonly documentErrorState = signal<string | null>(null);

  readonly pharmacies = computed(() => this.pharmaciesState());
  readonly search = computed(() => this.searchState());
  readonly statusFilter = computed(() => this.statusFilterState());
  readonly selectedPharmacy = computed(() => this.selectedPharmacyState());
  readonly docReadStates = computed(() => this.docReadStatesState());
  readonly currentViewerState = computed(() => this.viewerState());
  readonly showApproveConfirm = computed(() => this.showApproveConfirmState());
  readonly showRejectConfirm = computed(() => this.showRejectConfirmState());
  readonly editMode = computed(() => this.editModeState());
  readonly editableStatus = computed(() => this.editableStatusState());
  readonly editableStatuses = computed(() => PHARMACY_EDITABLE_STATUSES);
  readonly isSubModalOpen = computed(() =>
    this.viewerState() !== null || this.showApproveConfirmState() || this.showRejectConfirmState()
  );

  readonly rejectReason = computed(() => this.buildRejectReason());
  readonly selectedRejectReasons = computed(() => this.selectedRejectReasonsState());
  readonly customRejectReason = computed(() => this.customRejectReasonState());

  readonly actionMessage = computed(() => this.actionMessageState());
  readonly loading = computed(() => this.loadingState());
  readonly error = computed(() => this.errorState());

  readonly documentUrl = computed(() => this.documentUrlState());
  readonly documentLoading = computed(() => this.documentLoadingState());
  readonly documentError = computed(() => this.documentErrorState());

  // Cette propriete calcule les pharmacies visibles selon la recherche et le filtre choisi.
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
    // Cette methode efface manuellement le message de succes affiche dans la page.
  clearActionMessage(): void {
    this.actionMessageState.set('');
  }

  // Cette methode efface manuellement le message d erreur affiche dans la page.
  clearError(): void {
    this.errorState.set(null);
  }
  // Cette propriete calcule les compteurs utilises par les filtres de statut.
  readonly statusCounts = computed<PharmacyStatusCount>(() => {
    const pharmacies = this.pharmaciesState();

    return {
      all: pharmacies.length,
      EN_ATTENTE: pharmacies.filter((pharmacy) => pharmacy.status === 'EN_ATTENTE').length,
      APPROUVEE: pharmacies.filter((pharmacy) => pharmacy.status === 'APPROUVEE').length,
      ACTIVE: pharmacies.filter((pharmacy) => pharmacy.status === 'ACTIVE').length,
      REFUSEE: pharmacies.filter((pharmacy) => pharmacy.status === 'REFUSEE').length,
      SUSPENDUE: pharmacies.filter((pharmacy) => pharmacy.status === 'SUSPENDUE').length
    };
  });

  // Cette propriete retourne l etat de lecture des documents de la pharmacie selectionnee.
  readonly selectedPharmacyDocState = computed<PharmacyDocumentReadState>(() => {
    const selected = this.selectedPharmacyState();

    if (!selected) {
      return { ...DEFAULT_DOCUMENT_READ_STATE };
    }

    return this.getDocState(selected.id);
  });

  // Cette propriete indique si les deux documents ont ete lus.
  readonly selectedPharmacyBothDocsRead = computed<boolean>(() => {
    const selected = this.selectedPharmacyState();

    if (!selected) {
      return false;
    }

    return this.bothDocsRead(selected.id);
  });

  // Cette methode charge toutes les pharmacies depuis le backend.
  loadPharmacies(): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    this.service.getPharmacies().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (pharmacies) => {
        this.pharmaciesState.set(pharmacies);
        this.syncDocReadStates(pharmacies);
        this.syncFocusedPharmacySelection();
        this.loadingState.set(false);
      },
      error: () => {
        this.loadingState.set(false);
        this.errorState.set('Impossible de charger les pharmacies.');
      }
    });
  }

  // Cette methode met a jour la recherche texte.
  setSearch(value: string): void {
    this.searchState.set(value);
  }

  // Cette methode change le filtre de statut actif.
  setStatusFilter(filter: PharmacyFilter): void {
    this.statusFilterState.set(filter);
  }

  // Cette methode memorise une pharmacie ciblee via l URL et ouvre son detail si possible.
  setFocusedPharmacyId(pharmacyId: string | null): void {
    this.focusedPharmacyIdState.set(pharmacyId);
    this.syncFocusedPharmacySelection();
  }

  // Cette methode selectionne une pharmacie pour ouvrir son detail.
  selectPharmacy(pharmacy: Pharmacy | null): void {
    if (pharmacy && this.isEditableStatus(pharmacy.status)) {
      this.editableStatusState.set(pharmacy.status);
    }

    this.editModeState.set(false);
    this.selectedPharmacyState.set(pharmacy);
  }

  // Cette methode ouvre le detail directement en mode edition.
  startEditingPharmacy(pharmacy: Pharmacy): void {
    if (!this.isEditableStatus(pharmacy.status)) {
      this.editModeState.set(false);
      this.errorState.set('Seules les pharmacies actives ou suspendues peuvent etre modifiees.');
      return;
    }

    this.editableStatusState.set(pharmacy.status);
    this.selectedPharmacyState.set(pharmacy);
    this.editModeState.set(true);
    this.errorState.set(null);
  }

  // Cette methode ferme le mode edition sans fermer le detail.
  cancelEditingPharmacy(): void {
    const selected = this.selectedPharmacyState();

    this.editModeState.set(false);

    if (selected && this.isEditableStatus(selected.status)) {
      this.editableStatusState.set(selected.status);
    }
  }

  // Cette methode met a jour le statut choisi dans le select d edition.
  setEditableStatus(status: EditablePharmacyStatus): void {
    this.editableStatusState.set(status);
  }

  // Cette methode appelle le backend pour sauvegarder le nouveau statut.
  saveEditedStatus(): void {
    const selected = this.selectedPharmacyState();
    const targetStatus = this.editableStatusState();

    if (!selected || !this.isEditableStatus(targetStatus)) {
      return;
    }

    this.loadingState.set(true);
    this.errorState.set(null);

    this.service.updatePharmacyStatus(selected.id, targetStatus)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updatedPharmacy) => {
          const updatedPharmacies = this.replacePharmacyInList(updatedPharmacy);

          this.pharmaciesState.set(updatedPharmacies);
          this.selectedPharmacyState.set(updatedPharmacy);
          this.editModeState.set(false);
          this.loadingState.set(false);
          this.setActionMessage(`Le statut de ${updatedPharmacy.name} a été mis à jour avec succès.`);
        },
        error: () => {
          this.loadingState.set(false);
          this.errorState.set('Erreur lors de la mise à jour du statut de la pharmacie.');
        }
      });
  }

  // Cette methode ouvre la visionneuse et charge le document demande.
  openViewer(docType: PharmacyDocumentType): void {
    const selected = this.selectedPharmacyState();

    if (!selected) {
      return;
    }

    this.clearDocumentPreview();

    this.viewerState.set({
      pharmacyId: selected.id,
      docType,
      checked: false
    });

    this.documentLoadingState.set(true);
    this.documentErrorState.set(null);

    const pharmacyId = selected.id;

    this.service.getDocumentBlob(pharmacyId, docType)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (blob) => {
          const currentViewer = this.viewerState();

          if (!currentViewer || currentViewer.pharmacyId !== pharmacyId || currentViewer.docType !== docType) {
            return;
          }

          this.documentUrlState.set(URL.createObjectURL(blob));
          this.documentLoadingState.set(false);
        },
        error: () => {
          const currentViewer = this.viewerState();

          if (!currentViewer || currentViewer.pharmacyId !== pharmacyId || currentViewer.docType !== docType) {
            return;
          }

          this.documentLoadingState.set(false);
          this.documentErrorState.set("Impossible d'afficher ce document.");
        }
      });
  }

  // Cette methode ferme la visionneuse et nettoie la preview.
  closeViewer(): void {
    this.viewerState.set(null);
    this.clearDocumentPreview();
  }

  // Cette methode met a jour la case de confirmation dans la visionneuse.
  setViewerChecked(checked: boolean): void {
    const current = this.viewerState();

    if (!current) {
      return;
    }

    this.viewerState.set({
      ...current,
      checked
    });
  }

  // Cette methode confirme la lecture du document courant.
  confirmViewerRead(): void {
    const current = this.viewerState();

    if (
      !current ||
      !current.checked ||
      this.documentLoadingState() ||
      this.documentErrorState() ||
      !this.documentUrlState()
    ) {
      return;
    }

    this.markDocAsRead(current.pharmacyId, current.docType);
    this.closeViewer();
  }

  // Cette methode ouvre la modale d approbation uniquement pour une pharmacie en attente.
  openApproveConfirm(): void {
    const selected = this.selectedPharmacyState();

    if (!selected || selected.status !== 'EN_ATTENTE' || !this.bothDocsRead(selected.id)) {
      return;
    }

    this.showApproveConfirmState.set(true);
  }

  // Cette methode ferme la modale d approbation.
  closeApproveConfirm(): void {
    this.showApproveConfirmState.set(false);
  }

  // Cette methode ouvre la modale de rejet uniquement pour une pharmacie en attente.
  openRejectConfirm(): void {
    const selected = this.selectedPharmacyState();

    if (!selected || selected.status !== 'EN_ATTENTE' || !this.bothDocsRead(selected.id)) {
      return;
    }

    this.showRejectConfirmState.set(true);
  }

  // Cette methode ferme la modale de rejet.
  closeRejectConfirm(): void {
    this.showRejectConfirmState.set(false);
  }

  // Cette methode met a jour le commentaire libre du rejet.
  setCustomRejectReason(reason: string): void {
    this.customRejectReasonState.set(reason);
  }

  // Cette methode ajoute ou retire un motif predefini.
  toggleRejectReason(reason: string): void {
    this.selectedRejectReasonsState.update((current) =>
      current.includes(reason)
        ? current.filter((item) => item !== reason)
        : [...current, reason]
    );
  }

    // Cette methode approuve une pharmacie via le backend puis met a jour la liste locale.
  approvePharmacy(id: string): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    const selectedName = this.selectedPharmacyState()?.name ?? 'la pharmacie';

    this.service.approvePharmacy(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (updatedPharmacy) => {
        const updatedPharmacies = this.replacePharmacyInList(updatedPharmacy);

        this.pharmaciesState.set(updatedPharmacies);
        this.selectedPharmacyState.set(updatedPharmacy);
        this.syncDocReadStates(updatedPharmacies);
        this.markAllDocsRead(id);
        this.closeAllModals();
        this.loadingState.set(false);
        this.setActionMessage(`${selectedName} a été approuvée avec succès.`);
      },
      error: (error: Error) => {
        this.loadingState.set(false);

        const readableMessage =
          error.message?.trim().length
            ? `Impossible d'approuver ${selectedName} : ${error.message}`
            : 'Erreur lors de la validation de la pharmacie.';

        this.errorState.set(readableMessage);
      }
    });
  }


  // Cette methode rejette une pharmacie via le backend puis met a jour la liste locale.
  rejectPharmacy(id: string): void {
    const motif = this.buildRejectReason();

    if (!motif) {
      this.errorState.set('Le motif de refus est obligatoire.');
      return;
    }

    this.loadingState.set(true);
    this.errorState.set(null);

    const selectedName = this.selectedPharmacyState()?.name ?? 'la pharmacie';

    this.service.rejectPharmacy(id, { motif })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updatedPharmacy) => {
          const updatedPharmacies = this.replacePharmacyInList(updatedPharmacy);

          this.pharmaciesState.set(updatedPharmacies);
          this.syncDocReadStates(updatedPharmacies);
          this.markAllDocsRead(id);
          this.closeAllModals();
          this.loadingState.set(false);
          this.setActionMessage(`${selectedName} a été rejetée.`);
        },
        error: () => {
          this.loadingState.set(false);
          this.errorState.set('Erreur lors du rejet de la pharmacie.');
        }
      });
  }

  // Cette methode ferme toutes les modales ouvertes et nettoie l etat temporaire.
  closeAllModals(): void {
    this.selectedPharmacyState.set(null);
    this.viewerState.set(null);
    this.showApproveConfirmState.set(false);
    this.showRejectConfirmState.set(false);
    this.selectedRejectReasonsState.set([]);
    this.customRejectReasonState.set('');
    this.editModeState.set(false);
    this.clearDocumentPreview();
  }

  // Cette methode retourne l etat de lecture des documents pour une pharmacie donnee.
  getDocState(pharmacyId: string): PharmacyDocumentReadState {
    const pharmacy = this.pharmaciesState().find((item) => item.id === pharmacyId);

    if (pharmacy && pharmacy.status !== 'EN_ATTENTE') {
      return { cnopt: true, autorisation: true };
    }

    return this.docReadStatesState()[pharmacyId] ?? { ...DEFAULT_DOCUMENT_READ_STATE };
  }

  // Cette methode indique si les deux documents d une pharmacie ont deja ete lus.
  bothDocsRead(pharmacyId: string): boolean {
    const state = this.getDocState(pharmacyId);
    return state.cnopt && state.autorisation;
  }

  // Cette methode marque un document precis comme lu.
  private markDocAsRead(pharmacyId: string, docType: PharmacyDocumentType): void {
    this.docReadStatesState.update((current) => ({
      ...current,
      [pharmacyId]: {
        ...(current[pharmacyId] ?? { ...DEFAULT_DOCUMENT_READ_STATE }),
        [docType]: true
      }
    }));
  }

  // Cette methode marque les deux documents comme lus pour une pharmacie.
  private markAllDocsRead(pharmacyId: string): void {
    this.docReadStatesState.update((current) => ({
      ...current,
      [pharmacyId]: {
        cnopt: true,
        autorisation: true
      }
    }));
  }

  // Cette methode synchronise l etat de lecture pour les pharmacies deja traitees.
  private syncDocReadStates(pharmacies: ReadonlyArray<Pharmacy>): void {
    this.docReadStatesState.update((current) => {
      const nextState: Record<string, PharmacyDocumentReadState> = { ...current };

      for (const pharmacy of pharmacies) {
        if (pharmacy.status !== 'EN_ATTENTE') {
          nextState[pharmacy.id] = {
            cnopt: true,
            autorisation: true
          };
        }
      }

      return nextState;
    });
  }

  // Cette methode remplace une pharmacie mise a jour dans la liste locale.
  private replacePharmacyInList(updatedPharmacy: Pharmacy): ReadonlyArray<Pharmacy> {
    return this.pharmaciesState().map((pharmacy) =>
      pharmacy.id === updatedPharmacy.id ? updatedPharmacy : pharmacy
    );
  }

  // Cette methode ouvre automatiquement le detail de la pharmacie ciblee par l URL.
  private syncFocusedPharmacySelection(): void {
    const focusedPharmacyId = this.focusedPharmacyIdState();

    if (!focusedPharmacyId) {
      return;
    }

    if (this.selectedPharmacyState()?.id === focusedPharmacyId) {
      return;
    }

    const focusedPharmacy = this.pharmaciesState().find((pharmacy) => pharmacy.id === focusedPharmacyId);

    if (focusedPharmacy) {
      this.selectPharmacy(focusedPharmacy);
    }
  }

  // Cette methode nettoie l URL Blob et l etat de previsualisation courant.
  private clearDocumentPreview(): void {
    const currentUrl = this.documentUrlState();

    if (currentUrl) {
      URL.revokeObjectURL(currentUrl);
    }

    this.documentUrlState.set(null);
    this.documentLoadingState.set(false);
    this.documentErrorState.set(null);
  }

  // Cette methode affiche un message temporaire apres une action reussie.
  private setActionMessage(message: string): void {
    this.actionMessageState.set(message);

    timer(3500).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.actionMessageState.set('');
    });
  }

  // Cette methode construit le motif final envoye au backend.
  private buildRejectReason(): string {
    const selectedReasons = this.selectedRejectReasonsState();
    const customReason = this.customRejectReasonState().trim();

    const parts: string[] = [];

    if (selectedReasons.length > 0) {
      parts.push(...selectedReasons.map((reason) => `- ${reason}`));
    }

    if (customReason) {
      parts.push(`- Commentaire complementaire : ${customReason}`);
    }

    return parts.join('\n').trim();
  }

  // Cette methode indique si le statut est modifiable dans ce flux admin.
  private isEditableStatus(status: Pharmacy['status']): status is EditablePharmacyStatus {
    return status === 'ACTIVE' || status === 'SUSPENDUE';
  }
}
