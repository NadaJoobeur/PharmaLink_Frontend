import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { BiReclamationOverview } from '../../../../../core/admin/models/bi-statistics.model';

@Component({
  selector: 'app-bi-reclamation-matrix',
  standalone: true,
  imports: [],
  templateUrl: './bi-reclamation-matrix.component.html',
  styleUrl: './bi-reclamation-matrix.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BiReclamationMatrixComponent {
  readonly overview = input.required<BiReclamationOverview>();

  readonly maxTypeCount = computed(() =>
    Math.max(1, ...this.overview().topTypes.map(t => t.count))
  );

  typeBarWidth(count: number): string {
    const max = this.maxTypeCount();
    return `${Math.max((count / max) * 100, 4)}%`;
  }
}
