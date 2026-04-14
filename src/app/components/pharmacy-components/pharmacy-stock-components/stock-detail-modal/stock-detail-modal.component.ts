import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { StockAlertItem } from '../../../../../models/stock-alerts.model';
import { StockStatusBadgeComponent } from '../stock-status-badge/stock-status-badge.component';
import { getStockLevelLabel } from '../../../../utils/stock-alerts.utils';

@Component({
  selector: 'app-stock-detail-modal',
  standalone: true,
  imports: [DecimalPipe, StockStatusBadgeComponent],
  templateUrl: './stock-detail-modal.component.html',
  styleUrl: './stock-detail-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StockDetailModalComponent {

  readonly visible    = input<boolean>(false);
  readonly medication = input<StockAlertItem | null>(null);

  readonly closed   = output<void>();
  readonly openEdit = output<StockAlertItem>();

  readonly getStockLabel = getStockLevelLabel;

  onClose(): void {
    this.closed.emit();
  }

  onEdit(): void {
    const item = this.medication();
    if (!item) return;
    this.openEdit.emit(item);
  }

  onOverlayClick(): void {
    this.onClose();
  }
}