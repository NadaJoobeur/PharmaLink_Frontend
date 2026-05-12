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

  readonly topMeds = computed(() => this.medications());

  readonly maxDemand = computed(() =>
    Math.max(1, ...this.topMeds().map((med) => med.demandCount))
  );

  barWidth(demand: number): string {
    return `${Math.max((demand / this.maxDemand()) * 100, 4)}%`;
  }
}
