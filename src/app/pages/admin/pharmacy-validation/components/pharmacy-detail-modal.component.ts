import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import {
  AlertTriangle,
  Award,
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  LucideAngularModule,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
  X
} from 'lucide-angular';

import { PHARMACY_DOCUMENT_INFO, PHARMACY_DOCUMENTS } from '../../../../../core/admin/constants/pharmacy-validation.constants';
import { PHARMACY_STATUS_LABELS } from '../../../../../core/admin/constants/admin-status.constants';
import {
  EditablePharmacyStatus,
  PHARMACY_EDITABLE_STATUSES,
  PharmacyDocumentReadState,
  PharmacyDocumentType
} from '../../../../../core/admin/models/pharmacy-validation.model';
import { Pharmacy } from '../../../../../core/admin/models/pharmacy.model';

// Ce fichier pilote le modal de detail et son mode edition de statut.
@Component({
  selector: 'app-pharmacy-detail-modal',
  standalone: true,
  imports: [NgClass, LucideAngularModule],
  templateUrl: './pharmacy-detail-modal.component.html',
  styleUrl: './pharmacy-detail-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PharmacyDetailModalComponent {
  readonly closeIcon = X;
  readonly buildingIcon = Building2;
  readonly userIcon = User;
  readonly mapPinIcon = MapPin;
  readonly phoneIcon = Phone;
  readonly mailIcon = Mail;
  readonly fileIcon = FileText;
  readonly eyeIcon = Eye;
  readonly clockIcon = Clock;
  readonly warningIcon = AlertTriangle;
  readonly checkIcon = CheckCircle2;
  readonly awardIcon = Award;
  readonly shieldCheckIcon = ShieldCheck;

  readonly pharmacy = input<Pharmacy | null>(null);
  readonly docReadState = input.required<PharmacyDocumentReadState>();
  readonly bothDocsRead = input.required<boolean>();
  readonly blockBackdrop = input<boolean>(false);
  readonly editMode = input<boolean>(false);
  readonly editableStatus = input<EditablePharmacyStatus>('ACTIVE');

  readonly docs = PHARMACY_DOCUMENTS;
  readonly docInfo = PHARMACY_DOCUMENT_INFO;
  readonly editableStatuses = PHARMACY_EDITABLE_STATUSES;

  readonly close = output<void>();
  readonly openViewer = output<PharmacyDocumentType>();
  readonly approve = output<void>();
  readonly reject = output<void>();
  readonly editableStatusChange = output<EditablePharmacyStatus>();
  readonly cancelEdit = output<void>();
  readonly saveStatus = output<void>();

  // Cette methode retourne le libelle affiche dans le badge du detail.
  getStatusLabel(pharmacy: Pharmacy): string {
    if (pharmacy.status === 'APPROUVEE' && pharmacy.invitationExpiree) {
      return 'Invitation expiree';
    }

    return PHARMACY_STATUS_LABELS[pharmacy.status];
  }

  // Cette methode retourne le libelle affiche dans le select d edition.
  getEditableStatusLabel(status: EditablePharmacyStatus): string {
    return PHARMACY_STATUS_LABELS[status];
  }

  // Cette methode retourne les couleurs du badge de statut.
  getStatusColor(pharmacy: Pharmacy): { bg: string; text: string } {
    if (pharmacy.status === 'APPROUVEE' && pharmacy.invitationExpiree) {
      return { bg: '#fef2f2', text: '#b91c1c' };
    }

    if (pharmacy.status === 'ACTIVE') {
      return { bg: '#f0fdf4', text: '#166534' };
    }

    if (pharmacy.status === 'APPROUVEE') {
      return { bg: '#f0fdfa', text: '#115e59' };
    }

    if (pharmacy.status === 'REFUSEE') {
      return { bg: '#fef2f2', text: '#b91c1c' };
    }

    if (pharmacy.status === 'SUSPENDUE') {
      return { bg: '#f3f4f6', text: '#4b5563' };
    }

    return { bg: '#fffbeb', text: '#92400e' };
  }

  // Cette methode retourne l'icone a afficher pour chaque document.
  getDocIcon(docType: PharmacyDocumentType): typeof Award | typeof ShieldCheck {
    return docType === 'cnopt' ? this.awardIcon : this.shieldCheckIcon;
  }

  // Cette methode indique si un document a deja ete marque comme lu.
  isRead(docType: PharmacyDocumentType): boolean {
    return this.docReadState()[docType];
  }

  // Cette methode remonte le nouveau statut choisi dans le select.
  onEditableStatusChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as EditablePharmacyStatus;
    this.editableStatusChange.emit(value);
  }
}
