import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { timer } from 'rxjs';

import { DEFAULT_DOCUMENT_READ_STATE } from '../constants/pharmacy-validation.constants';
import {
  PharmacyDocumentReadState,
  PharmacyDocumentType,
  PharmacyDocumentViewerState,
  PharmacyFilter,
  PharmacyStatusCount
} from '../models/pharmacy-validation.model';
import { Pharmacy } from '../models/pharmacy.model';
import { PharmacyValidationService } from '../services/pharmacy-validation.service';

@Injectable({ providedIn: 'root' })
export class PharmacyValidationFacade {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(PharmacyValidationService);

  private readonly pharmaciesState = signal<ReadonlyArray<Pharmacy>>([]);
  private readonly searchState = signal<string>('');
  private readonly statusFilterState = signal<PharmacyFilter>('all');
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

  // Cette propriété calcule les pharmacies visibles selon la recherche et le filtre courant.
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

  // Cette propriété calcule les compteurs affichés dans les onglets de filtre.
  readonly statusCounts = computed<PharmacyStatusCount>(() => {
    const pharmacies = this.pharmaciesState();

    return {
      all: pharmacies.length,
      EN_ATTENTE: pharmacies.filter((pharmacy) => pharmacy.status === 'EN_ATTENTE').length,
      VALIDEE: pharmacies.filter((pharmacy) => pharmacy.status === 'VALIDEE').length,
      REFUSEE: pharmacies.filter((pharmacy) => pharmacy.status === 'REFUSEE').length
    };
  });

  // Cette propriété retourne l'état de lecture des documents pour la pharmacie sélectionnée.
  readonly selectedPharmacyDocState = computed<PharmacyDocumentReadState>(() => {
    const selected = this.selectedPharmacyState();

    if (!selected) {
      return { ...DEFAULT_DOCUMENT_READ_STATE };
    }

    return this.getDocState(selected.id);
  });

  // Cette propriété indique si les deux documents de la pharmacie sélectionnée ont été lus.
  readonly selectedPharmacyBothDocsRead = computed<boolean>(() => {
    const selected = this.selectedPharmacyState();

    if (!selected) {
      return false;
    }

    return this.bothDocsRead(selected.id);
  });

  // Cette méthode charge toutes les pharmacies depuis le backend admin.
  loadPharmacies(): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    this.service.getPharmacies().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (pharmacies) => {
        this.pharmaciesState.set(pharmacies);
        this.syncDocReadStates(pharmacies);
        this.loadingState.set(false);
      },
      error: () => {
        this.loadingState.set(false);
        this.errorState.set('Impossible de charger les pharmacies.');
      }
    });
  }

  // Cette méthode met à jour le texte de recherche.
  setSearch(value: string): void {
    this.searchState.set(value);
  }

  // Cette méthode change le filtre de statut actif.
  setStatusFilter(filter: PharmacyFilter): void {
    this.statusFilterState.set(filter);
  }

  // Cette méthode ouvre le détail d'une pharmacie sélectionnée.
  selectPharmacy(pharmacy: Pharmacy | null): void {
    this.selectedPharmacyState.set(pharmacy);
  }

  // Cette méthode ouvre la visionneuse et charge le document demandé depuis le backend.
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

  // Cette méthode ferme la visionneuse et nettoie l'aperçu du document.
  closeViewer(): void {
    this.viewerState.set(null);
    this.clearDocumentPreview();
  }

  // Cette méthode met à jour la case de confirmation cochée dans la visionneuse.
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

  // Cette méthode confirme la lecture du document courant si son affichage a réussi.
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

  // Cette méthode ouvre la modale d'approbation uniquement si les deux documents ont été lus.
  openApproveConfirm(): void {
    const selected = this.selectedPharmacyState();

    if (!selected || selected.status !== 'EN_ATTENTE' || !this.bothDocsRead(selected.id)) {
      return;
    }

    this.showApproveConfirmState.set(true);
  }

  // Cette méthode ferme la modale d'approbation.
  closeApproveConfirm(): void {
    this.showApproveConfirmState.set(false);
  }

  // Cette méthode ouvre la modale de rejet uniquement si les deux documents ont été lus.
  openRejectConfirm(): void {
    const selected = this.selectedPharmacyState();

    if (!selected || selected.status !== 'EN_ATTENTE' || !this.bothDocsRead(selected.id)) {
      return;
    }

    this.showRejectConfirmState.set(true);
  }

  // Cette méthode ferme la modale de rejet.
  closeRejectConfirm(): void {
    this.showRejectConfirmState.set(false);
  }

   // Cette méthode met à jour le commentaire libre du rejet.
  setCustomRejectReason(reason: string): void {
    this.customRejectReasonState.set(reason);
  }

  // Cette méthode ajoute ou retire un motif prédéfini de la sélection.
  toggleRejectReason(reason: string): void {
    this.selectedRejectReasonsState.update((current) =>
      current.includes(reason)
        ? current.filter((item) => item !== reason)
        : [...current, reason]
    );
  }


  // Cette méthode valide une pharmacie via le backend puis met à jour la liste locale.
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
        this.setActionMessage(`${selectedName} a ete approuvee avec succes`);
      },
      error: () => {
        this.loadingState.set(false);
        this.errorState.set("Erreur lors de la validation de la pharmacie.");
      }
    });
  }

    // Cette méthode refuse une pharmacie via le backend puis met à jour la liste locale.
  rejectPharmacy(id: string): void {
    const motif = this.buildRejectReason();

    if (!motif) {
      this.errorState.set("Le motif de refus est obligatoire.");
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
          this.setActionMessage(`${selectedName} a ete rejetee`);
        },
        error: () => {
          this.loadingState.set(false);
          this.errorState.set('Erreur lors du rejet de la pharmacie.');
        }
      });
  }



  // Cette méthode ferme toutes les modales ouvertes et nettoie l'état transitoire.
  closeAllModals(): void {
    this.selectedPharmacyState.set(null);
    this.viewerState.set(null);
    this.showApproveConfirmState.set(false);
    this.showRejectConfirmState.set(false);
    this.selectedRejectReasonsState.set([]);
    this.customRejectReasonState.set('');
    this.clearDocumentPreview();
  }

  // Cette méthode retourne l'état de lecture des documents pour une pharmacie donnée.
  getDocState(pharmacyId: string): PharmacyDocumentReadState {
    const pharmacy = this.pharmaciesState().find((item) => item.id === pharmacyId);

    if (pharmacy && pharmacy.status !== 'EN_ATTENTE') {
      return { cnopt: true, autorisation: true };
    }

    return this.docReadStatesState()[pharmacyId] ?? { ...DEFAULT_DOCUMENT_READ_STATE };
  }

  // Cette méthode indique si les deux documents d'une pharmacie ont déjà été lus.
  bothDocsRead(pharmacyId: string): boolean {
    const state = this.getDocState(pharmacyId);
    return state.cnopt && state.autorisation;
  }

  // Cette méthode marque un document précis comme lu pour une pharmacie.
  private markDocAsRead(pharmacyId: string, docType: PharmacyDocumentType): void {
    this.docReadStatesState.update((current) => ({
      ...current,
      [pharmacyId]: {
        ...(current[pharmacyId] ?? { ...DEFAULT_DOCUMENT_READ_STATE }),
        [docType]: true
      }
    }));
  }

  // Cette méthode marque les deux documents comme lus pour une pharmacie.
  private markAllDocsRead(pharmacyId: string): void {
    this.docReadStatesState.update((current) => ({
      ...current,
      [pharmacyId]: {
        cnopt: true,
        autorisation: true
      }
    }));
  }

  // Cette méthode synchronise l'état de lecture pour les pharmacies déjà traitées.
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

  // Cette méthode remplace une pharmacie mise à jour dans la liste locale.
  private replacePharmacyInList(updatedPharmacy: Pharmacy): ReadonlyArray<Pharmacy> {
    return this.pharmaciesState().map((pharmacy) =>
      pharmacy.id === updatedPharmacy.id ? updatedPharmacy : pharmacy
    );
  }

  // Cette méthode nettoie l'URL Blob et l'état de prévisualisation du document courant.
  private clearDocumentPreview(): void {
    const currentUrl = this.documentUrlState();

    if (currentUrl) {
      URL.revokeObjectURL(currentUrl);
    }

    this.documentUrlState.set(null);
    this.documentLoadingState.set(false);
    this.documentErrorState.set(null);
  }

  // Cette méthode affiche un message d'action temporaire à l'utilisateur.
  private setActionMessage(message: string): void {
    this.actionMessageState.set(message);

    timer(3500).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.actionMessageState.set('');
    });
  }
    // Cette méthode construit le motif final envoyé au backend à partir des choix et du commentaire libre.
  private buildRejectReason(): string {
    const selectedReasons = this.selectedRejectReasonsState();
    const customReason = this.customRejectReasonState().trim();

    const parts: string[] = [];

    if (selectedReasons.length > 0) {
      parts.push(...selectedReasons.map((reason) => `- ${reason}`));
    }

    if (customReason) {
      parts.push(`- Commentaire complémentaire : ${customReason}`);
    }

    return parts.join('\n').trim();
  }

}
