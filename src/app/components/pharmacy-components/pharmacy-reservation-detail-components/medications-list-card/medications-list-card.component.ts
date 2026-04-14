import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { Router } from '@angular/router';
import { ReservationMedication } from '../../../../../models/reservation.model';
import { StockAlertItem, StockLevel } from '../../../../../models/stock-alerts.model';

@Component({
  selector: 'app-medications-list-card',
  standalone: true,
  templateUrl: './medications-list-card.component.html',
  styleUrl: './medications-list-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MedicationsListCardComponent {

  private readonly router = inject(Router);

  readonly medications   = input.required<ReservationMedication[]>();
  readonly stockItems    = input<StockAlertItem[]>([]);
  readonly navigateToStock = output<void>();

  getStockForMed(medicationId: string): StockAlertItem | undefined {
    return this.stockItems().find(s => s.id === medicationId);
  }

  getStockClasses(level: StockLevel): { bg: string; text: string } {
    const map: Record<StockLevel, { bg: string; text: string }> = {
      disponible: { bg: 'stock-badge--disponible', text: 'Disponible' },
      faible:     { bg: 'stock-badge--faible',     text: 'Stock faible' },
      rupture:    { bg: 'stock-badge--rupture',     text: 'Rupture' },
    };
    return map[level];
  }

  onNavigateToStock(event: MouseEvent): void {
    event.stopPropagation();
    this.navigateToStock.emit();
  }
}