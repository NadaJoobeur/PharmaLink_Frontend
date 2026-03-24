import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { PHARMACY_STATUS_STYLES } from '../../../../core/admin/constants/admin-status.constants';
import { Pharmacy } from '../../../../core/admin/models/pharmacy.model';
import { AdminStatusBadgeComponent } from '../../../../shared/components/admin/admin-status-badge/admin-status-badge.component';
import { FormatDatePipe } from '../../../../shared/pipes/format-date.pipe';
import { PharmacyStatusLabelPipe } from '../../../../shared/pipes/pharmacy-status-label.pipe';

@Component({
  selector: 'app-pharmacy-validation-list',
  standalone: true,
  imports: [AdminStatusBadgeComponent, FormatDatePipe, PharmacyStatusLabelPipe],
  templateUrl: './pharmacy-validation-list.component.html',
  styleUrl: './pharmacy-validation-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PharmacyValidationListComponent {
  readonly pharmacies = input.required<ReadonlyArray<Pharmacy>>();

  readonly view = output<Pharmacy>();
  readonly approve = output<string>();
  readonly reject = output<Pharmacy>();

  getStatusClass(status: Pharmacy['status']): string {
    return PHARMACY_STATUS_STYLES[status].bgClass;
  }

  getStatusTextClass(status: Pharmacy['status']): string {
    return PHARMACY_STATUS_STYLES[status].textClass;
  }
}
