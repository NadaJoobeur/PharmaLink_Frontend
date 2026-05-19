import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { StatCard } from '../../../../../core/pharmacy/dashboard/models/stat-card.model';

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

  readonly cards: StatCard[] = [
    {
      label: '\u00c0 traiter',
      value: 5,
      subLabel: 'Demandes \u00e0 valider',
      icon: 'clock',
      clickable: true,
      route: '/pharmacy/reservations'
    },
    {
      label: 'Stock sensible',
      value: 3,
      subLabel: 'Rupture et seuils faibles',
      icon: 'alert',
      clickable: true,
      route: '/pharmacy/stock'
    },
  ];

  navigate(card: StatCard): void {
    if (card.clickable && card.route) {
      this.router.navigate([card.route]);
    }
  }

  navigateTo(route?: string, event?: Event): void {
    event?.stopPropagation();

    if (route) {
      this.router.navigate([route]);
    }
  }
}
