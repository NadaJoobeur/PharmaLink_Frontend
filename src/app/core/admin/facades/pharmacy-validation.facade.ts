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
import { PharmacyStatus, Pharmacy } from '../models/pharmacy.model';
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
  private readonly rejectReasonState = signal<string>('');
  private readonly actionMessageState = signal<string>('');
  private readonly loadingState = signal<boolean>(false);
  private readonly errorState = signal<string | null>(null);

  readonly pharmacies = computed(() => this.pharmaciesState());
  readonly search = computed(() => this.searchState());
  readonly statusFilter = computed(() => this.statusFilterState());
  readonly selectedPharmacy = computed(() => this.selectedPharmacyState());
  readonly docReadStates = computed(() => this.docReadStatesState());
  readonly currentViewerState = computed(() => this.viewerState());
  readonly showApproveConfirm = computed(() => this.showApproveConfirmState());
  readonly showRejectConfirm = computed(() => this.showRejectConfirmState());
  readonly isSubModalOpen = computed(() => this.viewerState() !== null || this.showApproveConfirmState() || this.showRejectConfirmState());
  readonly rejectReason = computed(() => this.rejectReasonState());
  readonly actionMessage = computed(() => this.actionMessageState());
  readonly loading = computed(() => this.loadingState());
  readonly error = computed(() => this.errorState());
  
  private readonly documentUrlState = signal<string | null>(null);
  private readonly documentLoadingState = signal<boolean>(false);
  private readonly documentErrorState = signal<string | null>(null);

  readonly documentUrl = computed(() => this.documentUrlState());
  readonly documentLoading = computed(() => this.documentLoadingState());
  readonly documentError = computed(() => this.documentErrorState());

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

    readonly statusCounts = computed<PharmacyStatusCount>(() => {
    const pharmacies = this.pharmaciesState();
    return {
      all: pharmacies.length,
      EN_ATTENTE: pharmacies.filter((pharmacy) => pharmacy.status === 'EN_ATTENTE').length,
      VALIDEE: pharmacies.filter((pharmacy) => pharmacy.status === 'VALIDEE').length,
      REFUSEE: pharmacies.filter((pharmacy) => pharmacy.status === 'REFUSEE').length
    };
  });


  readonly selectedPharmacyDocState = computed<PharmacyDocumentReadState>(() => {
    const selected = this.selectedPharmacyState();
    if (!selected) {
      return { ...DEFAULT_DOCUMENT_READ_STATE };
    }

    return this.getDocState(selected.id);
  });

  readonly selectedPharmacyBothDocsRead = computed<boolean>(() => {
    const selected = this.selectedPharmacyState();
    if (!selected) {
      return false;
    }

    return this.bothDocsRead(selected.id);
  });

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

  setSearch(value: string): void {
    this.searchState.set(value);
  }

  setStatusFilter(filter: PharmacyFilter): void {
    this.statusFilterState.set(filter);
  }

  selectPharmacy(pharmacy: Pharmacy | null): void {
    this.selectedPharmacyState.set(pharmacy);
  }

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


    closeViewer(): void {
    this.viewerState.set(null);
    this.clearDocumentPreview();
  }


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


  openApproveConfirm(): void {
    const selected = this.selectedPharmacyState();
    if (!selected || selected.status !== 'EN_ATTENTE' || !this.bothDocsRead(selected.id)) {
      return;
    }

    this.showApproveConfirmState.set(true);
  }

  closeApproveConfirm(): void {
    this.showApproveConfirmState.set(false);
  }

  openRejectConfirm(): void {
    const selected = this.selectedPharmacyState();
    if (!selected || selected.status !== 'EN_ATTENTE' || !this.bothDocsRead(selected.id)) {
      return;
    }

    this.showRejectConfirmState.set(true);
  }

  closeRejectConfirm(): void {
    this.showRejectConfirmState.set(false);
  }

  setRejectReason(reason: string): void {
    this.rejectReasonState.set(reason);
  }

  approvePharmacy(id: string): void {
    this.loadingState.set(true);
    const selectedName = this.selectedPharmacyState()?.name ?? 'la pharmacie';

    this.service.approvePharmacy(this.pharmaciesState(), id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (pharmacies) => {
        this.pharmaciesState.set(pharmacies);
        this.syncDocReadStates(pharmacies);
        this.markAllDocsRead(id);
        this.closeAllModals();
        this.loadingState.set(false);
        this.setActionMessage(`${selectedName} a ete approuvee avec succes`);
      },
      error: () => {
        this.loadingState.set(false);
        this.errorState.set('Erreur lors de la validation de la pharmacie.');
      }
    });
  }

  rejectPharmacy(id: string): void {
    this.loadingState.set(true);
    const selectedName = this.selectedPharmacyState()?.name ?? 'La pharmacie';

    this.service.rejectPharmacy(this.pharmaciesState(), id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (pharmacies) => {
        this.pharmaciesState.set(pharmacies);
        this.syncDocReadStates(pharmacies);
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

    closeAllModals(): void {
    this.selectedPharmacyState.set(null);
    this.viewerState.set(null);
    this.showApproveConfirmState.set(false);
    this.showRejectConfirmState.set(false);
    this.rejectReasonState.set('');
    this.clearDocumentPreview();
  }
  
    private clearDocumentPreview(): void {
    const currentUrl = this.documentUrlState();

    if (currentUrl) {
      URL.revokeObjectURL(currentUrl);
    }

    this.documentUrlState.set(null);
    this.documentLoadingState.set(false);
    this.documentErrorState.set(null);
  }


  getDocState(pharmacyId: string): PharmacyDocumentReadState {
    const pharmacy = this.pharmaciesState().find((item) => item.id === pharmacyId);
    if (pharmacy && pharmacy.status !== 'EN_ATTENTE') {
      return { cnopt: true, autorisation: true };
    }

    return this.docReadStatesState()[pharmacyId] ?? { ...DEFAULT_DOCUMENT_READ_STATE };
  }

  bothDocsRead(pharmacyId: string): boolean {
    const state = this.getDocState(pharmacyId);
    return state.cnopt && state.autorisation;
  }

  private markDocAsRead(pharmacyId: string, docType: PharmacyDocumentType): void {
    this.docReadStatesState.update((current) => ({
      ...current,
      [pharmacyId]: {
        ...(current[pharmacyId] ?? { ...DEFAULT_DOCUMENT_READ_STATE }),
        [docType]: true
      }
    }));
  }

  private markAllDocsRead(pharmacyId: string): void {
    this.docReadStatesState.update((current) => ({
      ...current,
      [pharmacyId]: {
        cnopt: true,
        autorisation: true
      }
    }));
  }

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

  private setActionMessage(message: string): void {
    this.actionMessageState.set(message);
    timer(3500).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.actionMessageState.set(''));
  }
}
