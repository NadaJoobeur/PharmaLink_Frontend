import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { LucideAngularModule, CheckCircle2, Search, Filter } from 'lucide-angular';

import { PharmacyValidationFacade } from '../../../../core/admin/facades/pharmacy-validation.facade';
import { PharmacyDocumentType, PharmacyFilter } from '../../../../core/admin/models/pharmacy-validation.model';
import { Pharmacy } from '../../../../core/admin/models/pharmacy.model';
import { PharmacyApproveModalComponent } from './components/pharmacy-approve-modal.component';
import { PharmacyDetailModalComponent } from './components/pharmacy-detail-modal.component';
import { PharmacyDocumentViewerModalComponent } from './components/pharmacy-document-viewer-modal.component';
import { PharmacyRejectModalComponent } from './components/pharmacy-reject-modal.component';
import { PharmacyValidationListComponent } from './components/pharmacy-validation-list.component';

// Ce fichier orchestre la page admin de gestion des pharmacies.
// Il branche la façade avec la liste et les modales de la feature.
@Component({
  selector: 'app-pharmacy-validation-page',
  standalone: true,
  imports: [
    LucideAngularModule,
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
  readonly searchIcon = Search;
  readonly filterIcon = Filter;

  private readonly facade = inject(PharmacyValidationFacade);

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

  // Cette propriété construit les filtres affichés au-dessus de la liste.
  // Elle inclut maintenant les pharmacies APPROUVEE et ACTIVE.
  readonly filterOptions = computed<ReadonlyArray<{ value: PharmacyFilter; label: string; count: number }>>(() => [
    { value: 'all', label: 'Toutes', count: this.statusCounts().all },
    { value: 'EN_ATTENTE', label: 'En attente', count: this.statusCounts().EN_ATTENTE },
    { value: 'APPROUVEE', label: 'Approuvées', count: this.statusCounts().APPROUVEE },
    { value: 'ACTIVE', label: 'Actives', count: this.statusCounts().ACTIVE },
    { value: 'REFUSEE', label: 'Rejetées', count: this.statusCounts().REFUSEE },
    { value: 'SUSPENDUE', label: 'Suspendues', count: this.statusCounts().SUSPENDUE }
  ]);

  // Cette méthode charge les pharmacies dès l'ouverture de la page.
  // Elle initialise la liste, les compteurs et les états liés au détail.
  ngOnInit(): void {
    this.facade.loadPharmacies();
  }

  // Cette méthode transmet la recherche texte à la façade.
  // Elle garde le composant concentré sur la présentation.
  setSearch(value: string): void {
    this.facade.setSearch(value);
  }

  // Cette méthode change le filtre de statut actif.
  // Elle permet de basculer entre tous les statuts supportés.
  setFilter(value: PharmacyFilter): void {
    this.facade.setStatusFilter(value);
  }

  // Cette méthode ouvre le détail d'une pharmacie.
  // Elle sélectionne la pharmacie courante dans la façade.
  openDetail(pharmacy: Pharmacy): void {
    this.facade.selectPharmacy(pharmacy);
  }

  // Cette méthode ferme le détail et réinitialise les sous-modales.
  // Elle garde l'état de la page propre après fermeture.
  closeDetail(): void {
    this.facade.closeAllModals();
  }

  // Cette méthode ouvre la visionneuse d'un document.
  // Elle délègue le chargement réel du fichier à la façade.
  openViewer(docType: PharmacyDocumentType): void {
    this.facade.openViewer(docType);
  }

  // Cette méthode ferme la visionneuse de document.
  // Elle nettoie aussi la prévisualisation courante.
  closeViewer(): void {
    this.facade.closeViewer();
  }

  // Cette méthode met à jour la case de confirmation dans la visionneuse.
  // Elle permet de confirmer explicitement la lecture d'un document.
  setViewerChecked(checked: boolean): void {
    this.facade.setViewerChecked(checked);
  }

  // Cette méthode confirme la lecture du document affiché.
  // Elle laisse la façade gérer la mise à jour d'état.
  confirmViewerRead(): void {
    this.facade.confirmViewerRead();
  }

  // Cette méthode ouvre la modale de confirmation d'approbation.
  // Elle ne fonctionne que pour une pharmacie encore en attente.
  openApproveConfirm(): void {
    this.facade.openApproveConfirm();
  }

  // Cette méthode ferme la modale d'approbation.
  // Elle garde la navigation des modales simple.
  closeApproveConfirm(): void {
    this.facade.closeApproveConfirm();
  }

  // Cette méthode ouvre la modale de rejet.
  // Elle s'appuie sur les règles métier déjà portées par la façade.
  openRejectConfirm(): void {
    this.facade.openRejectConfirm();
  }

  // Cette méthode ferme la modale de rejet.
  // Elle laisse l'état de sélection sous contrôle de la façade.
  closeRejectConfirm(): void {
    this.facade.closeRejectConfirm();
  }

  // Cette méthode lance l'approbation de la pharmacie sélectionnée.
  // Elle transmet simplement l'identifiant à la façade.
  approve(id: string): void {
    this.facade.approvePharmacy(id);
  }

  // Cette méthode met à jour le commentaire libre du rejet.
  // Elle alimente le motif final construit par la façade.
  setCustomRejectReason(value: string): void {
    this.facade.setCustomRejectReason(value);
  }

  // Cette méthode coche ou décoche un motif de rejet prédéfini.
  // Elle garde la sélection des raisons dans la façade.
  toggleRejectReason(value: string): void {
    this.facade.toggleRejectReason(value);
  }

  // Cette méthode lance le rejet de la pharmacie sélectionnée.
  // Le motif complet est préparé dans la façade avant l'appel backend.
  reject(id: string): void {
    this.facade.rejectPharmacy(id);
  }
}