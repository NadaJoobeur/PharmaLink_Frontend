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

import { PHARMACY_DOCUMENT_INFO, PHARMACY_DOCUMENTS } from '../../../../core/admin/constants/pharmacy-validation.constants';
import { PharmacyDocumentReadState, PharmacyDocumentType } from '../../../../core/admin/models/pharmacy-validation.model';
import { Pharmacy } from '../../../../core/admin/models/pharmacy.model';
import { PharmacyStatusLabelPipe } from '../../../../shared/pipes/pharmacy-status-label.pipe';

@Component({
  selector: 'app-pharmacy-detail-modal',
  standalone: true,
  imports: [NgClass, LucideAngularModule, PharmacyStatusLabelPipe],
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

  readonly docs = PHARMACY_DOCUMENTS;
  readonly docInfo = PHARMACY_DOCUMENT_INFO;

  readonly close = output<void>();
  readonly openViewer = output<PharmacyDocumentType>();
  readonly approve = output<void>();
  readonly reject = output<void>();

    getStatusColor(status: Pharmacy['status']): { bg: string; text: string } {
    if (status === 'VALIDEE') {
      return { bg: '#f0fdf4', text: '#166534' };
    }

    if (status === 'REFUSEE') {
      return { bg: '#fef2f2', text: '#b91c1c' };
    }

    return { bg: '#fffbeb', text: '#92400e' };
  }

  getDocIcon(docType: PharmacyDocumentType): typeof Award | typeof ShieldCheck {
    return docType === 'cnopt' ? this.awardIcon : this.shieldCheckIcon;
  }

  isRead(docType: PharmacyDocumentType): boolean {
    return this.docReadState()[docType];
  }
}
