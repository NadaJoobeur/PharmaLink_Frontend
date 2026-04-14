import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StockAlertItem } from '../../../../../models/stock-alerts.model';
import { StockTableRowComponent } from '../stock-table-row/stock-table-row.component';
import { StockEmptyStateComponent } from '../stock-empty-state/stock-empty-state.component';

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

  onView(item: StockAlertItem): void {
    this.view.emit(item);
  }

  onEdit(item: StockAlertItem): void {
    this.edit.emit(item);
  }

  onDelete(item: StockAlertItem): void {
    this.deleteItem.emit(item);
  }

  trackByMedicationId(index: number, item: StockAlertItem): string {
    return item.id;
  }
}