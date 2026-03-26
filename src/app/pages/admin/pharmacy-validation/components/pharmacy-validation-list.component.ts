import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Building2, CheckCircle2, Eye, LucideAngularModule, XCircle } from 'lucide-angular';

import { PHARMACY_STATUS_STYLES } from '../../../../core/admin/constants/admin-status.constants';
import { Pharmacy } from '../../../../core/admin/models/pharmacy.model';
import { FormatDatePipe } from '../../../../shared/pipes/format-date.pipe';
import { PharmacyStatusLabelPipe } from '../../../../shared/pipes/pharmacy-status-label.pipe';

@Component({
  selector: 'app-pharmacy-validation-list',
  standalone: true,
  imports: [NgClass, FormatDatePipe, PharmacyStatusLabelPipe, LucideAngularModule],
  templateUrl: './pharmacy-validation-list.component.html',
  styleUrl: './pharmacy-validation-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PharmacyValidationListComponent {
  readonly buildingIcon = Building2;
  readonly eyeIcon = Eye;
  readonly approveIcon = CheckCircle2;
  readonly rejectIcon = XCircle;

  readonly pharmacies = input.required<ReadonlyArray<Pharmacy>>();

  readonly view = output<Pharmacy>();
  readonly approve = output<string>();
  readonly reject = output<Pharmacy>();

  getStatusBgClass(status: Pharmacy['status']): string {
    return PHARMACY_STATUS_STYLES[status].bgClass;
  }

  getStatusTextClass(status: Pharmacy['status']): string {
    return PHARMACY_STATUS_STYLES[status].textClass;
  }
}
