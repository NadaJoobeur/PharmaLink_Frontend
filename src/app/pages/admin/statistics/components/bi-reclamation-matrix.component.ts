import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import {
  BiReclamationCell,
  BiReclamationOverview
} from '../../../../../core/admin/models/bi-statistics.model';
import { ReclamationSourceRole, ReclamationStatus } from '../../../../../core/admin/models/reclamation-management.model';

interface MatrixRow {
  readonly status: ReclamationStatus;
  readonly label: string;
  readonly cells: ReadonlyArray<{ source: ReclamationSourceRole; count: number }>;
  readonly total: number;
}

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

  readonly sources: ReadonlyArray<{ key: ReclamationSourceRole; label: string }> = [
    { key: 'patient',    label: 'Patient' },
    { key: 'pharmacien', label: 'Pharmacien' },
    { key: 'assistant',  label: 'Assistant' }
  ];

  readonly rows = computed<ReadonlyArray<MatrixRow>>(() => {
    const o = this.overview();
    return o.statusTotals.map((st) => {
      const cells = this.sources.map((s) => {
        const cell = o.matrix.find((c: BiReclamationCell) => c.status === st.status && c.sourceRole === s.key);
        return { source: s.key, count: cell?.count ?? 0 };
      });
      return {
        status: st.status,
        label: st.label,
        cells,
        total: st.count
      };
    });
  });

  cellHeat(count: number, max: number): string {
    if (count === 0 || max === 0) return '0';
    const ratio = count / max;
    if (ratio >= 0.66) return 'high';
    if (ratio >= 0.33) return 'med';
    return 'low';
  }

  get maxCellValue(): number {
    return Math.max(0, ...this.overview().matrix.map((c) => c.count));
  }
}
