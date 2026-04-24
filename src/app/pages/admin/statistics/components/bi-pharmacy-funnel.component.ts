import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { BiPharmacyFunnel } from '../../../../../core/admin/models/bi-statistics.model';

@Component({
  selector: 'app-bi-pharmacy-funnel',
  standalone: true,
  imports: [],
  templateUrl: './bi-pharmacy-funnel.component.html',
  styleUrl: './bi-pharmacy-funnel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BiPharmacyFunnelComponent {
  readonly funnel = input.required<BiPharmacyFunnel>();

  readonly totalPharmacies = computed(() =>
    this.funnel().steps.reduce((sum, s) => sum + s.count, 0)
  );

  barWidth(share: number): string {
    return `${Math.max(share, 3)}%`;
  }
}
