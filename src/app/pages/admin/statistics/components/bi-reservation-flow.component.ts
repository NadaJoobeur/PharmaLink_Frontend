import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { BiReservationFlow } from '../../../../../core/admin/models/bi-statistics.model';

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

  // Garde une largeur minimale pour rendre les statuts tres minoritaires visibles.
  barWidth(share: number): string {
    return `${Math.max(share, 2)}%`;
  }
}
