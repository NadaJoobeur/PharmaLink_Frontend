import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ArrowRight, Building2, Clock3, LucideAngularModule } from 'lucide-angular';

import { Pharmacy } from '../../../../../core/admin/models/pharmacy.model';

@Component({
  selector: 'app-dashboard-pending-pharmacies',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './dashboard-pending-pharmacies.component.html',
  styleUrl: './dashboard-pending-pharmacies.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardPendingPharmaciesComponent {
  readonly buildingIcon = Building2;
  readonly clockIcon = Clock3;
  readonly arrowRightIcon = ArrowRight;

  readonly pharmacies = input.required<ReadonlyArray<Pharmacy>>();

  readonly manage = output<void>();
  readonly openItem = output<void>();
}