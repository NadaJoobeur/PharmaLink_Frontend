import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule, NgClass } from '@angular/common';
import { StockLevel } from '../../../../../models/stock-alerts.model';

@Component({
  selector: 'app-stock-status-badge',
  standalone: true,
  imports: [NgClass],
  templateUrl: './stock-status-badge.component.html',
  styleUrl: './stock-status-badge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StockStatusBadgeComponent {
  readonly level = input.required<StockLevel>();

  readonly label = computed(() => {
    const map: Record<StockLevel, string> = {
      disponible: 'Disponible',
      faible:     'Stock faible',
      rupture:    'Rupture',
    };
    return map[this.level()];
  });

  readonly badgeClass = computed(() => ({
    'stock-badge--disponible': this.level() === 'disponible',
    'stock-badge--faible':     this.level() === 'faible',
    'stock-badge--rupture':    this.level() === 'rupture',
  }));
}