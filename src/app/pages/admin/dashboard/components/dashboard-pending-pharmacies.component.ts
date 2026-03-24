import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Pharmacy } from '../../../../core/admin/models/pharmacy.model';

@Component({
  selector: 'app-dashboard-pending-pharmacies',
  standalone: true,
  templateUrl: './dashboard-pending-pharmacies.component.html',
  styleUrl: './dashboard-pending-pharmacies.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardPendingPharmaciesComponent {
  readonly pharmacies = input.required<ReadonlyArray<Pharmacy>>();

  readonly manage = output<void>();
  readonly openItem = output<void>();
}
