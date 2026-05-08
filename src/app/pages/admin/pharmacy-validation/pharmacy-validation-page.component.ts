import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { LucideAngularModule, CheckCircle2, Filter, X } from 'lucide-angular';

import { PharmacyValidationFacade } from '../../../../core/admin/facades/pharmacy-validation.facade';
import { EditablePharmacyStatus, PharmacyDocumentType, PharmacyFilter } from '../../../../core/admin/models/pharmacy-validation.model';
import { Pharmacy } from '../../../../core/admin/models/pharmacy.model';
import { AdminSearchFilterBarComponent } from '../../../shared/components/admin/admin-search-filter-bar/admin-search-filter-bar.component';
import { PharmacyApproveModalComponent } from './components/pharmacy-approve-modal.component';
import { PharmacyDetailModalComponent } from './components/pharmacy-detail-modal.component';
import { PharmacyDocumentViewerModalComponent } from './components/pharmacy-document-viewer-modal.component';
import { PharmacyRejectModalComponent } from './components/pharmacy-reject-modal.component';
import { PharmacyValidationListComponent } from './components/pharmacy-validation-list.component';

// Ce fichier orchestre la page admin de validation et de gestion des pharmacies.
@Component({
  selector: 'app-pharmacy-validation-page',
  standalone: true,
  imports: [
    LucideAngularModule,
    AdminSearchFilterBarComponent,
    PharmacyApproveModalComponent,
    PharmacyDetailModalComponent,
    PharmacyDocumentViewerModalComponent,
    PharmacyRejectModalComponent,
    PharmacyValidationListComponent
  ],
  templateUrl: './pharmacy-validation-page.component.html',
  styleUrl: './pharmacy-validation-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PharmacyValidationPageComponent implements OnInit {
  readonly checkCircleIcon = CheckCircle2;
  readonly filterIcon = Filter;
  readonly closeIcon = X;

  private readonly facade = inject(PharmacyValidationFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = this.facade.loading;
  readonly error = this.facade.error;
  readonly pharmacies = this.facade.pharmacies;
  readonly filteredPharmacies = this.facade.filteredPharmacies;
  readonly statusCounts = this.facade.statusCounts;
  readonly selectedPharmacy = this.facade.selectedPharmacy;
  readonly selectedPharmacyDocState = this.facade.selectedPharmacyDocState;
  readonly selectedPharmacyBothDocsRead = this.facade.selectedPharmacyBothDocsRead;
  readonly currentViewerState = this.facade.currentViewerState;
  readonly showApproveConfirm = this.facade.showApproveConfirm;
  readonly showRejectConfirm = this.facade.showRejectConfirm;
  readonly isSubModalOpen = this.facade.isSubModalOpen;
  readonly actionMessage = this.facade.actionMessage;
  readonly rejectReason = this.facade.rejectReason;
  readonly search = this.facade.search;
  readonly statusFilter = this.facade.statusFilter;
  readonly documentUrl = this.facade.documentUrl;
  readonly documentLoading = this.facade.documentLoading;
  readonly documentError = this.facade.documentError;
  readonly selectedRejectReasons = this.facade.selectedRejectReasons;
  readonly customRejectReason = this.facade.customRejectReason;
  readonly editMode = this.facade.editMode;
  readonly editableStatus = this.facade.editableStatus;

  // Cette propriete construit les filtres affiches au-dessus de la liste.
  readonly filterOptions = computed<ReadonlyArray<{ value: PharmacyFilter; label: string; count: number }>>(() => [
    { value: 'all', label: 'Toutes', count: this.statusCounts().all },
    { value: 'EN_ATTENTE', label: 'En attente', count: this.statusCounts().EN_ATTENTE },
    { value: 'APPROUVEE', label: 'Approuvees', count: this.statusCounts().APPROUVEE },
    { value: 'ACTIVE', label: 'Actives', count: this.statusCounts().ACTIVE },
    { value: 'REFUSEE', label: 'Rejetees', count: this.statusCounts().REFUSEE },
    { value: 'SUSPENDUE', label: 'Suspendues', count: this.statusCounts().SUSPENDUE }
  ]);

  // Cette methode charge les pharmacies des l'ouverture de la page.
  ngOnInit(): void {
    this.facade.loadPharmacies();

    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        this.facade.setFocusedPharmacyId(params.get('focus'));
      });
  }

  // Cette methode transmet la recherche texte a la facade.
  setSearch(value: string): void {
    this.facade.setSearch(value);
  }

  // Cette methode convertit le filtre recu depuis la barre partagee.
  setFilter(value: string): void {
    this.facade.setStatusFilter(value as PharmacyFilter);
  }

  // Cette methode ferme manuellement le message de succes.
  dismissActionMessage(): void {
    this.facade.clearActionMessage();
  }

  // Cette methode ferme manuellement le message d erreur.
  dismissError(): void {
    this.facade.clearError();
  }

  // Cette methode ouvre le detail d'une pharmacie en mode lecture.
  openDetail(pharmacy: Pharmacy): void {
    this.facade.selectPharmacy(pharmacy);
  }

  // Cette methode ouvre le detail d'une pharmacie en mode edition.
  openEdit(pharmacy: Pharmacy): void {
    this.facade.startEditingPharmacy(pharmacy);
  }

  // Cette methode met a jour le statut choisi dans le modal.
  setEditableStatus(value: EditablePharmacyStatus): void {
    this.facade.setEditableStatus(value);
  }

  // Cette methode sauvegarde le statut choisi via le backend.
  saveEditedStatus(): void {
    this.facade.saveEditedStatus();
  }

  // Cette methode annule l'edition sans fermer le modal.
  cancelEdit(): void {
    this.facade.cancelEditingPharmacy();
  }

  // Cette methode ferme le detail et reinitialise les sous-modales.
  closeDetail(): void {
    this.facade.closeAllModals();
  }

  // Cette methode ouvre la visionneuse d'un document.
  openViewer(docType: PharmacyDocumentType): void {
    this.facade.openViewer(docType);
  }

  // Cette methode ferme la visionneuse de document.
  closeViewer(): void {
    this.facade.closeViewer();
  }

  // Cette methode met a jour la case de confirmation dans la visionneuse.
  setViewerChecked(checked: boolean): void {
    this.facade.setViewerChecked(checked);
  }

  // Cette methode confirme la lecture du document affiche.
  confirmViewerRead(): void {
    this.facade.confirmViewerRead();
  }

  // Cette methode ouvre la modale de confirmation d'approbation.
  openApproveConfirm(): void {
    this.facade.openApproveConfirm();
  }

  // Cette methode ferme la modale d'approbation.
  closeApproveConfirm(): void {
    this.facade.closeApproveConfirm();
  }

  // Cette methode ouvre la modale de rejet.
  openRejectConfirm(): void {
    this.facade.openRejectConfirm();
  }

  // Cette methode ferme la modale de rejet.
  closeRejectConfirm(): void {
    this.facade.closeRejectConfirm();
  }

  // Cette methode lance l'approbation de la pharmacie selectionnee.
  approve(id: string): void {
    this.facade.approvePharmacy(id);
  }

  // Cette methode met a jour le commentaire libre du rejet.
  setCustomRejectReason(value: string): void {
    this.facade.setCustomRejectReason(value);
  }

  // Cette methode coche ou decoche un motif de rejet predefini.
  toggleRejectReason(value: string): void {
    this.facade.toggleRejectReason(value);
  }

  // Cette methode lance le rejet de la pharmacie selectionnee.
  reject(id: string): void {
    this.facade.rejectPharmacy(id);
  }
}
