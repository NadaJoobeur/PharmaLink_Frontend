import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { LucideAngularModule, CheckCircle2, Search, Filter } from 'lucide-angular';

import { PharmacyValidationFacade } from '../../../core/admin/facades/pharmacy-validation.facade';
import { PharmacyDocumentType, PharmacyFilter } from '../../../core/admin/models/pharmacy-validation.model';
import { Pharmacy } from '../../../core/admin/models/pharmacy.model';
import { PharmacyApproveModalComponent } from './components/pharmacy-approve-modal.component';
import { PharmacyDetailModalComponent } from './components/pharmacy-detail-modal.component';
import { PharmacyDocumentViewerModalComponent } from './components/pharmacy-document-viewer-modal.component';
import { PharmacyRejectModalComponent } from './components/pharmacy-reject-modal.component';
import { PharmacyValidationListComponent } from './components/pharmacy-validation-list.component';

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

    readonly filterOptions = computed<ReadonlyArray<{ value: PharmacyFilter; label: string; count: number }>>(() => [
    { value: 'all', label: 'Toutes', count: this.statusCounts().all },
    { value: 'EN_ATTENTE', label: 'En attente', count: this.statusCounts().EN_ATTENTE },
    { value: 'VALIDEE', label: 'Approuvees', count: this.statusCounts().VALIDEE },
    { value: 'REFUSEE', label: 'Rejetees', count: this.statusCounts().REFUSEE }
  ]);

  ngOnInit(): void {
    this.facade.loadPharmacies();
  }

  setSearch(value: string): void {
    this.facade.setSearch(value);
  }

  setFilter(value: PharmacyFilter): void {
    this.facade.setStatusFilter(value);
  }

  openDetail(pharmacy: Pharmacy): void {
    this.facade.selectPharmacy(pharmacy);
  }

  closeDetail(): void {
    this.facade.closeAllModals();
  }

  openViewer(docType: PharmacyDocumentType): void {
    this.facade.openViewer(docType);
  }

  closeViewer(): void {
    this.facade.closeViewer();
  }

  setViewerChecked(checked: boolean): void {
    this.facade.setViewerChecked(checked);
  }

  confirmViewerRead(): void {
    this.facade.confirmViewerRead();
  }

  openApproveConfirm(): void {
    this.facade.openApproveConfirm();
  }

  closeApproveConfirm(): void {
    this.facade.closeApproveConfirm();
  }

  openRejectConfirm(): void {
    this.facade.openRejectConfirm();
  }

  closeRejectConfirm(): void {
    this.facade.closeRejectConfirm();
  }

  approve(id: string): void {
    this.facade.approvePharmacy(id);
  }

    setCustomRejectReason(value: string): void {
    this.facade.setCustomRejectReason(value);
  }

  toggleRejectReason(value: string): void {
    this.facade.toggleRejectReason(value);
  }


  reject(id: string): void {
    this.facade.rejectPharmacy(id);
  }
}
