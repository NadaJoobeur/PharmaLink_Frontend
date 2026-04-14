import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { TopMedication } from '../../../../../core/admin/models/statistics.model';

@Component({
  selector: 'app-dashboard-top-medications',
  standalone: true,
  templateUrl: './dashboard-top-medications.component.html',
  styleUrl: './dashboard-top-medications.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardTopMedicationsComponent {
  readonly medications = input.required<ReadonlyArray<TopMedication>>();

  getBarWidth(searches: number): number {
    const topSearches = this.medications()[0]?.searches ?? 0;
    if (topSearches <= 0) {
      return 0;
    }

    return (searches / topSearches) * 100;
  }
}