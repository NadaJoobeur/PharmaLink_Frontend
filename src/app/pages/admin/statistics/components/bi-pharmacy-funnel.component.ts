import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { BiPharmacyFunnel } from '../../../../../core/admin/models/bi-statistics.model';

@Component({
  selector: 'app-bi-pharmacy-funnel',
  standalone: true,
  imports: [],
  templateUrl: './bi-pharmacy-funnel.component.html',
  styleUrl: './bi-pharmacy-funnel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BiPharmacyFunnelComponent {
  readonly funnel = input.required<BiPharmacyFunnel>();

  // Largeur visuelle de la barre — plafonnée à 100% du conteneur
  barWidth(share: number): string {
    return `${Math.max(share, 4)}%`;
  }
}
