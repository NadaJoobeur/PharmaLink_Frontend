import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StockAlertItem } from '../../../../../core/pharmacy/stock/models/stock.model';
import { StockStatusBadgeComponent } from '../stock-status-badge/stock-status-badge.component';

// Ligne du tableau representant un medicament du stock.
@Component({
  selector: 'app-stock-table-row',
  standalone: true,
  imports: [CommonModule, StockStatusBadgeComponent],
  templateUrl: './stock-table-row.component.html',
  styleUrl: './stock-table-row.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StockTableRowComponent {
  readonly medication = input.required<StockAlertItem>();

  readonly view = output<StockAlertItem>();
  readonly edit = output<StockAlertItem>();
  readonly deleteItem = output<StockAlertItem>();

  // Emet l action de consultation de la ligne courante.
  onView(): void {
    this.view.emit(this.medication());
  }

  // Emet l action de modification de la ligne courante.
  onEdit(): void {
    this.edit.emit(this.medication());
  }

  // Emet l action de suppression de la ligne courante.
  onDelete(): void {
    this.deleteItem.emit(this.medication());
  }
}
