import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { StockAlertItem } from '../../../../../core/pharmacy/stock/models/stock.model';
import { StockStatusBadgeComponent } from '../stock-status-badge/stock-status-badge.component';
import { getStockLevelLabel } from '../../../../utils/stock-alerts.utils';

// Modal affichant le detail d un medicament du stock.
@Component({
  selector: 'app-stock-detail-modal',
  standalone: true,
  imports: [DecimalPipe, StockStatusBadgeComponent],
  templateUrl: './stock-detail-modal.component.html',
  styleUrl: './stock-detail-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StockDetailModalComponent {
  readonly visible = input<boolean>(false);
  readonly medication = input<StockAlertItem | null>(null);

  readonly closed = output<void>();
  readonly openEdit = output<StockAlertItem>();

  readonly getStockLabel = getStockLevelLabel;

  // Ferme le modal de detail.
  onClose(): void {
    this.closed.emit();
  }

  // Ouvre le formulaire d edition pour le medicament courant.
  onEdit(): void {
    const item = this.medication();

    if (!item) {
      return;
    }

    this.openEdit.emit(item);
  }

  // Ferme le modal lors d un clic sur l overlay.
  onOverlayClick(): void {
    this.onClose();
  }
}
