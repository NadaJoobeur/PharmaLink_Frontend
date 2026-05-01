import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { StockAlertItem } from '../../../../../core/pharmacy/stock/models/stock.model';
import { StockStatusBadgeComponent } from '../../pharmacy-stock-components/stock-status-badge/stock-status-badge.component';

// Composant d affichage des alertes stock du dashboard pharmacie.
@Component({
  selector: 'app-stock-alerts',
  standalone: true,
  imports: [StockStatusBadgeComponent],
  templateUrl: './stock-alerts.component.html',
  styleUrl: './stock-alerts.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StockAlertsComponent {
  private readonly router = inject(Router);

  readonly items = input<readonly StockAlertItem[]>([]);

  readonly lowStockCount = computed(() =>
    this.items().filter((medication) => medication.stockLevel === 'faible').length
  );

  readonly outOfStockCount = computed(() =>
    this.items().filter((medication) => medication.stockLevel === 'rupture').length
  );

  readonly totalAlertsCount = computed(() =>
    this.lowStockCount() + this.outOfStockCount()
  );

  readonly stockAlerts = computed(() =>
    this.items()
      .filter((medication) => medication.stockLevel === 'faible' || medication.stockLevel === 'rupture')
      .sort((a, b) => {
        if (a.stockLevel === b.stockLevel) {
          return a.quantity - b.quantity;
        }

        return a.stockLevel === 'rupture' ? -1 : 1;
      })
  );

  readonly visibleAlerts = computed(() =>
    this.stockAlerts().slice(0, 4)
  );

  readonly hasAlerts = computed(() => this.stockAlerts().length > 0);

  // Redirige vers la page complete de gestion du stock.
  onViewAll(): void {
    this.router.navigate(['/pharmacy/stock']);
  }
}
