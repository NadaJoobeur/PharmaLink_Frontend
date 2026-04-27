import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { BiHeaderKpis } from '../../../../../core/admin/models/bi-statistics.model';

interface KpiTile {
  readonly label: string;
  readonly value: string;
  readonly hint: string;
  readonly isAnchor?: boolean;
  readonly accentValue?: boolean;
}

@Component({
  selector: 'app-bi-kpi-band',
  standalone: true,
  imports: [],
  templateUrl: './bi-kpi-band.component.html',
  styleUrl: './bi-kpi-band.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BiKpiBandComponent {
  readonly kpis = input.required<BiHeaderKpis>();

  readonly tiles = computed<ReadonlyArray<KpiTile>>(() => {
    const k = this.kpis();
    return [
      {
        label: 'Pharmacies actives',
        value: String(k.networkSize),
        hint: `sur ${k.networkTotal} enregistrées — ${k.activationRate}% activées`,
        isAnchor: true
      },
      {
        label: 'Réservations enregistrées',
        value: String(k.totalReservations),
        hint: 'toutes périodes confondues'
      },
      {
        label: 'Demandes honorées',
        value: `${k.confirmationRate}%`,
        hint: 'acceptées et traitées par les pharmacies',
        accentValue: true
      },
      {
        label: 'Temps de réponse moyen',
        value: this.formatMinutes(k.avgConfirmationMinutes),
        hint: 'entre la demande et la confirmation'
      }
    ];
  });

  private formatMinutes(min: number): string {
    if (min === 0) return '—';
    if (min < 60) return `${min} min`;
    const h = Math.floor(min / 60);
    const r = min % 60;
    return r === 0 ? `${h}h` : `${h}h ${r}m`;
  }
}
