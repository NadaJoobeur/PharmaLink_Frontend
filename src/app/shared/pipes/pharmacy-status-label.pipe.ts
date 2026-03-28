import { Pipe, PipeTransform } from '@angular/core';

import { PHARMACY_STATUS_LABELS } from '../../core/admin/constants/admin-status.constants';
import { PharmacyStatus } from '../../core/admin/models/pharmacy.model';

@Pipe({
  name: 'pharmacyStatusLabel',
  standalone: true,
  pure: true
})
export class PharmacyStatusLabelPipe implements PipeTransform {
  transform(value: PharmacyStatus): string {
    return PHARMACY_STATUS_LABELS[value];
  }
}
