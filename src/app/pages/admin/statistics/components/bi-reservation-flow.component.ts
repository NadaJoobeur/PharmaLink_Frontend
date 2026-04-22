import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { BiReservationFlow } from '../../../../../core/admin/models/bi-statistics.model';

interface FlowKpi {
  readonly label: string;
  readonly value: string;
  readonly tone: 'positive' | 'neutral' | 'warning' | 'negative';
}

@Component({
  selector: 'app-bi-reservation-flow',
  standalone: true,
  imports: [],
  templateUrl: './bi-reservation-flow.component.html',
  styleUrl: './bi-reservation-flow.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BiReservationFlowComponent {
  readonly flow = input.required<BiReservationFlow>();

  readonly kpis = computed<ReadonlyArray<FlowKpi>>(() => {
    const f = this.flow();
    return [
      { label: 'Confirmation', value: `${f.confirmationRate}%`, tone: 'positive' },
      { label: 'Récupération', value: `${f.completionRate}%`, tone: 'positive' },
      { label: 'Expiration',   value: `${f.expirationRate}%`,  tone: 'warning' },
      { label: 'Refus',        value: `${f.refusalRate}%`,     tone: 'negative' },
      { label: 'Annulation',   value: `${f.cancellationRate}%`,tone: 'neutral' },
      { label: 'Délai conf.',  value: this.formatMin(f.avgConfirmationMinutes), tone: 'neutral' }
    ];
  });

  barWidth(share: number): string {
    return `${Math.max(share, 2)}%`;
  }

  private formatMin(min: number): string {
    if (min === 0) return '—';
    if (min < 60) return `${min}m`;
    const h = Math.floor(min / 60);
    const r = min % 60;
    return r === 0 ? `${h}h` : `${h}h${r}`;
  }
}
