import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

import {
  BiReclamationOverview,
  BiReclamationStatusTotal,
  BiReclamationTopType
} from '../../../../../core/admin/models/bi-statistics.model';
import { ReclamationSourceRole, ReclamationStatus } from '../../../../../core/admin/models/reclamation-management.model';

interface DecoratedStatusTotal extends BiReclamationStatusTotal {
  readonly share: number;
}

interface SourceSummary {
  readonly role:  ReclamationSourceRole;
  readonly label: string;
  readonly count: number;
  readonly pct:   number;
}

interface DonutSegment extends SourceSummary {
  readonly color:      string;
  readonly dashArray:  string;
  readonly dashOffset: number;
}

const ROLE_COLORS: Record<ReclamationSourceRole, string> = {
  patient:    '#0EA5A4',
  pharmacien: '#0B8C8B',
  assistant:  '#94a3b8'
};

const DONUT_R = 52;
const DONUT_C = 2 * Math.PI * DONUT_R; // 326.73 px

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

  /** Statut actuellement sélectionné — null = vue globale */
  readonly activeStatus = signal<ReclamationStatus | null>(null);

  /** Rayon + circumférence exposés au template pour le SVG */
  readonly donutR = DONUT_R;
  readonly donutC = DONUT_C;

  // ── Totaux par statut ────────────────────────────────────────────────────────

  readonly statusTotals = computed<ReadonlyArray<DecoratedStatusTotal>>(() => {
    const total = Math.max(this.overview().total, 1);
    return this.overview().statusTotals.map(s => ({
      ...s,
      share: Math.round((s.count / total) * 100)
    }));
  });

  // ── Sources filtrées selon statut actif ──────────────────────────────────────

  readonly selectedStatusSources = computed<ReadonlyArray<SourceSummary>>(() => {
    const status = this.activeStatus();

    const acc = new Map<ReclamationSourceRole, number>([
      ['patient', 0], ['pharmacien', 0], ['assistant', 0]
    ]);

    for (const cell of this.overview().matrix) {
      if (status === null || cell.status === status) {
        acc.set(cell.sourceRole, (acc.get(cell.sourceRole) ?? 0) + cell.count);
      }
    }

    const roleTotal = Math.max([...acc.values()].reduce((a, b) => a + b, 0), 1);
    const pct = (role: ReclamationSourceRole) =>
      Math.round(((acc.get(role) ?? 0) / roleTotal) * 100);

    return [
      { role: 'patient',    label: 'Patients',    count: acc.get('patient')    ?? 0, pct: pct('patient')    },
      { role: 'pharmacien', label: 'Pharmaciens', count: acc.get('pharmacien') ?? 0, pct: pct('pharmacien') },
      { role: 'assistant',  label: 'Assistants',  count: acc.get('assistant')  ?? 0, pct: pct('assistant')  }
    ];
  });

  // ── Segments SVG pour le donut ───────────────────────────────────────────────

  readonly donutSegments = computed<ReadonlyArray<DonutSegment>>(() => {
    const sources = this.selectedStatusSources();
    const total   = Math.max(sources.reduce((s, x) => s + x.count, 0), 1);

    let offset = 0;
    return sources.map(src => {
      const length = (src.count / total) * DONUT_C;
      const seg: DonutSegment = {
        ...src,
        color:      ROLE_COLORS[src.role],
        dashArray:  `${length} ${DONUT_C}`,
        dashOffset: -offset
      };
      offset += length;
      return seg;
    });
  });

  readonly donutTotal = computed(() => {
    const status = this.activeStatus();
    if (status === null) return this.overview().total;
    return this.statusTotals().find(s => s.status === status)?.count ?? 0;
  });

  readonly activeStatusLabel = computed(() => {
    const s = this.activeStatus();
    return s ? (this.statusTotals().find(t => t.status === s)?.label ?? null) : null;
  });

  // ── Motifs ───────────────────────────────────────────────────────────────────

  readonly visibleTopTypes = computed<ReadonlyArray<BiReclamationTopType>>(() =>
    this.overview().topTypes.slice(0, 5)
  );

  readonly maxMotifCount = computed(() =>
    Math.max(...this.overview().topTypes.slice(0, 5).map(m => m.count), 1)
  );

  // ── KPIs synthèse ────────────────────────────────────────────────────────────

  readonly resolutionPct = computed(() =>
    Math.round(this.overview().resolutionRate * 100)
  );

  // ── Actions ──────────────────────────────────────────────────────────────────

  selectStatus(status: ReclamationStatus): void {
    this.activeStatus.update(current => current === status ? null : status);
  }
}
