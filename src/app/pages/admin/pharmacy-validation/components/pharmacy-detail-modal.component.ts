import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Pharmacy } from '../../../../core/admin/models/pharmacy.model';
import { PharmacyStatusLabelPipe } from '../../../../shared/pipes/pharmacy-status-label.pipe';

@Component({
  selector: 'app-pharmacy-detail-modal',
  standalone: true,
  imports: [PharmacyStatusLabelPipe],
  templateUrl: './pharmacy-detail-modal.component.html',
  styleUrl: './pharmacy-detail-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PharmacyDetailModalComponent {
  readonly pharmacy = input<Pharmacy | null>(null);

  readonly close = output<void>();
  readonly approve = output<string>();
  readonly reject = output<Pharmacy>();
}
