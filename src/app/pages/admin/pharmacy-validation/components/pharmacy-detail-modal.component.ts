import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Building2, Clock, FileText, LucideAngularModule, Mail, MapPin, Phone, User, X } from 'lucide-angular';

import { PHARMACY_STATUS_STYLES } from '../../../../core/admin/constants/admin-status.constants';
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
  readonly clockIcon = Clock;

  readonly pharmacy = input<Pharmacy | null>(null);

  readonly close = output<void>();
  readonly approve = output<string>();
  readonly reject = output<Pharmacy>();

  getStatusBgClass(status: Pharmacy['status']): string {
    return PHARMACY_STATUS_STYLES[status].bgClass;
  }

  getStatusTextClass(status: Pharmacy['status']): string {
    return PHARMACY_STATUS_STYLES[status].textClass;
  }
}
