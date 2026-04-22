import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { BiTerritorialCoverage } from '../../../../../core/admin/models/bi-statistics.model';

@Component({
  selector: 'app-bi-territorial-coverage',
  standalone: true,
  imports: [],
  templateUrl: './bi-territorial-coverage.component.html',
  styleUrl: './bi-territorial-coverage.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BiTerritorialCoverageComponent {
  readonly coverage = input.required<BiTerritorialCoverage>();

  barWidth(reservations: number, max: number): string {
    if (max === 0) return '2%';
    return `${Math.max((reservations / max) * 100, 2)}%`;
  }

  completionTone(rate: number, reservations: number): 'positive' | 'neutral' | 'negative' {
    if (reservations === 0) return 'neutral';
    if (rate >= 70) return 'positive';
    if (rate < 50) return 'negative';
    return 'neutral';
  }
}
