import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { StockAlertItem } from '../../../../../models/stock-alerts.model';
import { StockStatusBadgeComponent } from '../../pharmacy-stock-components/stock-status-badge/stock-status-badge.component';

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

  private readonly medications = signal<readonly StockAlertItem[]>([
    {
      id: 'med-1',
      name: 'Augmentin',
      dosage: '1 g',
      dci: 'Amoxicilline + Acide clavulanique',
      forme: 'Comprimé',
      laboratoire: 'GSK',
      quantity: 0,
      threshold: 10,
      price: 18.900,
      stockLevel: 'rupture'
    },
    {
      id: 'med-2',
      name: 'Doliprane',
      dosage: '1000 mg',
      dci: 'Paracétamol',
      forme: 'Comprimé',
      laboratoire: 'Sanofi',
      quantity: 8,
      threshold: 15,
      price: 3.500,
      stockLevel: 'faible'
    },
    {
      id: 'med-3',
      name: 'Ventoline',
      dosage: '100 µg',
      dci: 'Salbutamol',
      forme: 'Inhalateur',
      laboratoire: 'GSK',
      quantity: 0,
      threshold: 8,
      price: 12.000,
      stockLevel: 'rupture'
    },
    {
      id: 'med-4',
      name: 'Efferalgan',
      dosage: '500 mg',
      dci: 'Paracétamol',
      forme: 'Comprimé effervescent',
      laboratoire: 'UPSA',
      quantity: 24,
      threshold: 10,
      price: 6.900,
      stockLevel: 'disponible'
    },
    {
      id: 'med-5',
      name: 'Smecta',
      dosage: '3 g',
      dci: 'Diosmectite',
      forme: 'Sachet',
      laboratoire: 'Ipsen',
      quantity: 5,
      threshold: 12,
      price: 8.750,
      stockLevel: 'faible'
    }
  ]);

  readonly lowStockCount = computed(() =>
    this.medications().filter((medication) => medication.stockLevel === 'faible').length
  );

  readonly outOfStockCount = computed(() =>
    this.medications().filter((medication) => medication.stockLevel === 'rupture').length
  );

  readonly totalAlertsCount = computed(() =>
    this.lowStockCount() + this.outOfStockCount()
  );

  readonly stockAlerts = computed(() =>
    this.medications()
      .filter((medication) => medication.stockLevel === 'faible' || medication.stockLevel === 'rupture')
      .sort((a, b) => {
        if (a.stockLevel === b.stockLevel) {
          return a.quantity - b.quantity;
        }

        return a.stockLevel === 'rupture' ? -1 : 1;
      })
  );

  readonly hasAlerts = computed(() => this.totalAlertsCount() > 0);

  onViewAll(): void {
    this.router.navigate(['/pharmacy/stock']);
  }
}