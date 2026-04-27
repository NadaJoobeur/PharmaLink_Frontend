import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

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

  readonly topCities = computed(() => this.coverage().cities.slice(0, 9));

  barWidth(reservations: number, max: number): string {
    if (max === 0) return '3%';
    return `${Math.max((reservations / max) * 100, 3)}%`;
  }

  completionTone(rate: number, reservations: number): 'ok' | 'mid' | 'low' | 'none' {
    if (reservations === 0) return 'none';
    if (rate >= 70) return 'ok';
    if (rate >= 50) return 'mid';
    return 'low';
  }
}
