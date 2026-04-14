import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StockAlertItem } from '../../../../../models/stock-alerts.model';
import { StockStatusBadgeComponent } from '../stock-status-badge/stock-status-badge.component';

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

  onView(): void {
    this.view.emit(this.medication());
  }

  onEdit(): void {
    this.edit.emit(this.medication());
  }

  onDelete(): void {
    this.deleteItem.emit(this.medication());
  }
}