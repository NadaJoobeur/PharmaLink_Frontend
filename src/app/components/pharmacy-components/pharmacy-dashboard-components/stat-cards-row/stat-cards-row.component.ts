import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { inject } from '@angular/core';
import { StatCard } from '../../../../models/stat-card.model';

@Component({
  selector: 'app-stat-cards-row',
  standalone: true,
  imports: [],
  templateUrl: './stat-cards-row.component.html',
  styleUrl: './stat-cards-row.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StatCardsRowComponent {

  private readonly router = inject(Router);

  // Données statiques mock — sera remplacé par service
  readonly cards: StatCard[] = [
    {
      label:       'En attente',
      value:       4,
      subLabel:    'Réservations à traiter',
      accentColor: '#3B82F6',
      iconBg:      '#EFF6FF',
      iconColor:   '#2563EB',
      icon:        'clock',
      clickable:   true,
      route:       '/pharmacy/reservations'
    },
    {
      label:       'Confirmées',
      value:       12,
      subLabel:    'Prêtes à récupérer',
      accentColor: '#16A34A',
      iconBg:      '#ECFDF5',
      iconColor:   '#16A34A',
      icon:        'check',
      clickable:   false
    },
    {
      label:       'Expirées',
      value:       2,
      subLabel:    'Non récupérées',
      accentColor: '#D97706',
      iconBg:      '#FFFBEB',
      iconColor:   '#D97706',
      icon:        'x-circle',
      clickable:   false
    },
    {
      label:       'Alertes stock',
      value:       3,
      subLabel:    '1 rupture · 2 faible',
      accentColor: '#DC2626',
      iconBg:      '#FEF2F2',
      iconColor:   '#DC2626',
      icon:        'alert',
      clickable:   true,
      route:       '/pharmacy/stock'
    }
  ];

  navigate(card: StatCard): void {
    if (card.clickable && card.route) {
      this.router.navigate([card.route]);
    }
  }
}
