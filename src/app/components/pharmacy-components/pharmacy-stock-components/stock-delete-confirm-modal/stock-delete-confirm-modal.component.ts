import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { StockAlertItem } from '../../../../../core/pharmacy/stock/models/stock.model';

// Modal de confirmation de suppression d un medicament du stock.
@Component({
  selector: 'app-stock-delete-confirm-modal',
  standalone: true,
  templateUrl: './stock-delete-confirm-modal.component.html',
  styleUrl: './stock-delete-confirm-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StockDeleteConfirmModalComponent {
  readonly visible = input<boolean>(false);
  readonly busy = input<boolean>(false);
  readonly medication = input<StockAlertItem | null>(null);

  readonly cancelled = output<void>();
  readonly confirmed = output<void>();
}
