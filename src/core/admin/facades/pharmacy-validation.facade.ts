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

// Ce fichier centralise l'état et les actions de la page admin des pharmacies.
// Il garde la logique métier hors des composants.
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

  // Cette propriété calcule les pharmacies visibles selon la recherche et le filtre choisi.
  // Elle alimente directement la liste affichée dans la page admin.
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

  // Cette propriété calcule les compteurs utilisés par les filtres de statut.
  // Elle suit les nouveaux statuts backend, y compris APPROUVEE et ACTIVE.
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

  // Cette propriété retourne l'état de lecture des documents de la pharmacie sélectionnée.
  // Elle simplifie le branchement avec le modal détail.
  readonly selectedPharmacyDocState = computed<PharmacyDocumentReadState>(() => {
    const selected = this.selectedPharmacyState();

    if (!selected) {
      return { ...DEFAULT_DOCUMENT_READ_STATE };
    }

    return this.getDocState(selected.id);
  });

  // Cette propriété indique si les deux documents ont été lus.
  // Elle sert à activer ou bloquer les actions dans le détail.
  readonly selectedPharmacyBothDocsRead = computed<boolean>(() => {
    const selected = this.selectedPharmacyState();

    if (!selected) {
      return false;
    }

    return this.bothDocsRead(selected.id);
  });

  // Cette méthode charge toutes les pharmacies depuis le backend.
  // Elle initialise aussi l'état de lecture des documents déjà traités.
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

  // Cette méthode met à jour la recherche texte.
  // Elle déclenche automatiquement le recalcul de la liste filtrée.
  setSearch(value: string): void {
    this.searchState.set(value);
  }

  // Cette méthode change le filtre de statut actif.
  // Elle permet de naviguer entre EN_ATTENTE, APPROUVEE, ACTIVE et les autres états.
  setStatusFilter(filter: PharmacyFilter): void {
    this.statusFilterState.set(filter);
  }

  // Cette méthode sélectionne une pharmacie pour ouvrir son détail.
  // Elle alimente le modal détail avec les données courantes.
  selectPharmacy(pharmacy: Pharmacy | null): void {
    this.selectedPharmacyState.set(pharmacy);
  }

  // Cette méthode ouvre la visionneuse et charge le document demandé.
  // Elle réinitialise d'abord l'état de preview précédent.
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

  // Cette méthode ferme la visionneuse et nettoie la preview.
  // Elle évite de laisser une ancienne URL Blob active.
  closeViewer(): void {
    this.viewerState.set(null);
    this.clearDocumentPreview();
  }

  // Cette méthode met à jour la case de confirmation dans la visionneuse.
  // Elle permet de confirmer explicitement la lecture d'un document.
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

  // Cette méthode confirme la lecture du document courant.
  // Elle ne valide la lecture que si le document est bien affiché et coché.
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

  // Cette méthode ouvre la modale d'approbation uniquement pour une pharmacie en attente.
  // Elle impose aussi la lecture préalable des deux documents.
  openApproveConfirm(): void {
    const selected = this.selectedPharmacyState();

    if (!selected || selected.status !== 'EN_ATTENTE' || !this.bothDocsRead(selected.id)) {
      return;
    }

    this.showApproveConfirmState.set(true);
  }

  // Cette méthode ferme la modale d'approbation.
  // Elle garde le contrôle de l'état dans la façade.
  closeApproveConfirm(): void {
    this.showApproveConfirmState.set(false);
  }

  // Cette méthode ouvre la modale de rejet uniquement pour une pharmacie en attente.
  // Elle impose aussi la lecture préalable des deux documents.
  openRejectConfirm(): void {
    const selected = this.selectedPharmacyState();

    if (!selected || selected.status !== 'EN_ATTENTE' || !this.bothDocsRead(selected.id)) {
      return;
    }

    this.showRejectConfirmState.set(true);
  }

  // Cette méthode ferme la modale de rejet.
  // Elle garde les composants de présentation simples.
  closeRejectConfirm(): void {
    this.showRejectConfirmState.set(false);
  }

  // Cette méthode met à jour le commentaire libre du rejet.
  // Elle alimente le motif final envoyé au backend.
  setCustomRejectReason(reason: string): void {
    this.customRejectReasonState.set(reason);
  }

  // Cette méthode ajoute ou retire un motif prédéfini.
  // Elle maintient la sélection de rejet cohérente.
  toggleRejectReason(reason: string): void {
    this.selectedRejectReasonsState.update((current) =>
      current.includes(reason)
        ? current.filter((item) => item !== reason)
        : [...current, reason]
    );
  }

  // Cette méthode approuve une pharmacie via le backend puis met à jour la liste locale.
  // Elle synchronise aussi le détail et les états de lecture.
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
        this.setActionMessage(`${selectedName} a été approuvée avec succès`);
      },
      error: () => {
        this.loadingState.set(false);
        this.errorState.set("Erreur lors de la validation de la pharmacie.");
      }
    });
  }

  // Cette méthode rejette une pharmacie via le backend puis met à jour la liste locale.
  // Elle bloque l'action tant qu'aucun motif n'est renseigné.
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
          this.setActionMessage(`${selectedName} a été rejetée`);
        },
        error: () => {
          this.loadingState.set(false);
          this.errorState.set('Erreur lors du rejet de la pharmacie.');
        }
      });
  }

  // Cette méthode ferme toutes les modales ouvertes et nettoie l'état temporaire.
  // Elle est utilisée quand une action se termine ou quand l'utilisateur ferme le détail.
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
  // Toute pharmacie déjà traitée est considérée comme entièrement lue.
  getDocState(pharmacyId: string): PharmacyDocumentReadState {
    const pharmacy = this.pharmaciesState().find((item) => item.id === pharmacyId);

    if (pharmacy && pharmacy.status !== 'EN_ATTENTE') {
      return { cnopt: true, autorisation: true };
    }

    return this.docReadStatesState()[pharmacyId] ?? { ...DEFAULT_DOCUMENT_READ_STATE };
  }

  // Cette méthode indique si les deux documents d'une pharmacie ont déjà été lus.
  // Elle sert à piloter l'activation des boutons d'action.
  bothDocsRead(pharmacyId: string): boolean {
    const state = this.getDocState(pharmacyId);
    return state.cnopt && state.autorisation;
  }

  // Cette méthode marque un document précis comme lu.
  // Elle conserve les autres états déjà présents.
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
  // Elle est utilisée dès qu'une pharmacie n'est plus en attente.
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
  // Elle évite de redemander la lecture des documents après approbation ou rejet.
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
  // Elle évite un rechargement complet de la page après action.
  private replacePharmacyInList(updatedPharmacy: Pharmacy): ReadonlyArray<Pharmacy> {
    return this.pharmaciesState().map((pharmacy) =>
      pharmacy.id === updatedPharmacy.id ? updatedPharmacy : pharmacy
    );
  }

  // Cette méthode nettoie l'URL Blob et l'état de prévisualisation courant.
  // Elle évite une fuite mémoire quand on change de document ou de modal.
  private clearDocumentPreview(): void {
    const currentUrl = this.documentUrlState();

    if (currentUrl) {
      URL.revokeObjectURL(currentUrl);
    }

    this.documentUrlState.set(null);
    this.documentLoadingState.set(false);
    this.documentErrorState.set(null);
  }

  // Cette méthode affiche un message temporaire après une action réussie.
  // Elle retire automatiquement ce message après quelques secondes.
  private setActionMessage(message: string): void {
    this.actionMessageState.set(message);

    timer(3500).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.actionMessageState.set('');
    });
  }

  // Cette méthode construit le motif final envoyé au backend.
  // Elle fusionne les motifs cochés et le commentaire libre.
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
