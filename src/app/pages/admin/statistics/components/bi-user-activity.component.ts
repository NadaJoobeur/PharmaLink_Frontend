import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

import {
  BiUserActivity,
  BiUserActivityRow,
  BiUserActivityStatusKey,
  BiUserActivityStatusSlice
} from '../../../../../core/admin/models/bi-statistics.model';

interface UserStatusSegment extends BiUserActivityStatusSlice {
  readonly color: string;
  readonly startAngle: number;
  readonly endAngle: number;
}

interface RoleChip {
  readonly role:  string;
  readonly count: number;
  readonly rate:  number;
}

interface EnrichedSegment extends UserStatusSegment {
  readonly roles: ReadonlyArray<RoleChip>;
}

const PALETTE: Readonly<Record<BiUserActivityStatusKey, string>> = {
  active:            '#0EA5A4',
  suspended:         '#F97316',
  pendingActivation: '#94A3B8'
};

@Component({
  selector: 'app-bi-user-activity',
  standalone: true,
  imports: [],
  templateUrl: './bi-user-activity.component.html',
  styleUrl:    './bi-user-activity.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BiUserActivityComponent {
  readonly activity = input.required<BiUserActivity>();

  private readonly hoveredKey = signal<BiUserActivityStatusKey | null>(null);
  private readonly pinnedKey  = signal<BiUserActivityStatusKey>('active');

  // ── Géométrie SVG ──────────────────────────────────────────────────────────
  readonly cx = 60;
  readonly cy = 60;
  readonly r  = 44;

  // ── Segments ───────────────────────────────────────────────────────────────

  readonly segments = computed<ReadonlyArray<UserStatusSegment>>(() => {
    const total    = this.activity().grandTotal;
    const gapAngle = total > 0 ? 3 : 0;
    let cursor     = -90;

    return this.activity().statusBreakdown.map(slice => {
      const angle        = total === 0 ? 0 : (slice.count / total) * 360;
      const visibleAngle = Math.max(angle - gapAngle, 0);
      const startAngle   = cursor + gapAngle / 2;
      const endAngle     = startAngle + visibleAngle;
      cursor += angle;

      return { ...slice, color: PALETTE[slice.key], startAngle, endAngle };
    });
  });

  /**
   * Chaque segment enrichi avec sa ventilation par rôle pré-calculée.
   * Tout est toujours rendu côté template — aucun @if conditionnel = zéro zig-zag.
   */
  readonly enrichedSegments = computed<ReadonlyArray<EnrichedSegment>>(() =>
    this.segments().map(seg => ({
      ...seg,
      roles: this.activity().rows
        .map(row => ({
          role:  row.label,
          count: this.countFor(row, seg.key),
          rate:  this.rateFor(row, seg.key)
        }))
        .filter(r => r.count > 0)
        .sort((a, b) => b.count - a.count)
    }))
  );

  // ── Segment actif (hover > pin) ────────────────────────────────────────────

  readonly activeSegment = computed<EnrichedSegment | null>(() => {
    const key = this.hoveredKey() ?? this.pinnedKey();
    return this.enrichedSegments().find(s => s.key === key) ?? this.enrichedSegments()[0] ?? null;
  });

  // ── Handlers ───────────────────────────────────────────────────────────────

  onEnter(key: BiUserActivityStatusKey): void { this.hoveredKey.set(key); }
  onLeave(): void                             { this.hoveredKey.set(null); }
  onSelect(key: BiUserActivityStatusKey): void {
    this.pinnedKey.set(key);
    this.hoveredKey.set(null);
  }

  // ── SVG arc ────────────────────────────────────────────────────────────────

  describeArc(startAngle: number, endAngle: number): string {
    if (endAngle <= startAngle) return '';
    const s     = this.polar(startAngle);
    const e     = this.polar(endAngle);
    const large = endAngle - startAngle > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${this.r} ${this.r} 0 ${large} 1 ${e.x} ${e.y}`;
  }

  private polar(deg: number): { x: number; y: number } {
    const rad = (deg * Math.PI) / 180;
    return { x: this.cx + this.r * Math.cos(rad), y: this.cy + this.r * Math.sin(rad) };
  }

  private countFor(row: BiUserActivityRow, key: BiUserActivityStatusKey): number {
    switch (key) {
      case 'active':            return row.active;
      case 'suspended':         return row.suspended;
      case 'pendingActivation': return row.pendingActivation;
    }
  }

  private rateFor(row: BiUserActivityRow, key: BiUserActivityStatusKey): number {
    switch (key) {
      case 'active':            return row.activeRate;
      case 'suspended':         return row.suspendedRate;
      case 'pendingActivation': return row.pendingActivationRate;
    }
  }
}
