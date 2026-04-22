import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { BiTopMedication } from '../../../../../core/admin/models/bi-statistics.model';

@Component({
  selector: 'app-bi-top-medications',
  standalone: true,
  imports: [],
  templateUrl: './bi-top-medications.component.html',
  styleUrl: './bi-top-medications.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BiTopMedicationsComponent {
  readonly medications = input.required<ReadonlyArray<BiTopMedication>>();

  readonly maxDemand = computed(() =>
    Math.max(0, ...this.medications().map((m) => m.demandCount))
  );

  barWidth(demand: number): string {
    const max = this.maxDemand();
    if (max === 0) return '2%';
    return `${Math.max((demand / max) * 100, 5)}%`;
  }
}
