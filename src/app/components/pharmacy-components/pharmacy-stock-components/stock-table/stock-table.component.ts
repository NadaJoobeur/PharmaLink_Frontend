import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StockAlertItem } from '../../../../../core/pharmacy/stock/models/stock.model';
import { StockTableRowComponent } from '../stock-table-row/stock-table-row.component';
import { StockEmptyStateComponent } from '../stock-empty-state/stock-empty-state.component';

// Tableau principal affichant les médicaments du stock.
@Component({
  selector: 'app-stock-table',
  standalone: true,
  imports: [CommonModule, StockTableRowComponent, StockEmptyStateComponent],
  templateUrl: './stock-table.component.html',
  styleUrl: './stock-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StockTableComponent {
  readonly medications = input<StockAlertItem[]>([]);

  readonly view = output<StockAlertItem>();
  readonly edit = output<StockAlertItem>();
  readonly deleteItem = output<StockAlertItem>();

  // Emet l action de consultation d un medicament.
  onView(item: StockAlertItem): void {
    this.view.emit(item);
  }

  // Emet l action de modification d un medicament.
  onEdit(item: StockAlertItem): void {
    this.edit.emit(item);
  }

  // Emet l action de suppression d un medicament.
  onDelete(item: StockAlertItem): void {
    this.deleteItem.emit(item);
  }

  // Retourne la cle de suivi Angular pour un medicament.
  trackByMedicationId(index: number, item: StockAlertItem): string {
    return item.id;
  }
}
