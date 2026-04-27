import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
// Import du modele core (champs francais : medicamentId, nom, quantite).
import { MedicamentReservation } from '../../../../../core/pharmacy/reservations/models/pharmacy-reservation.model';
import { StockAlertItem } from '../../../../../core/pharmacy/stock/models/stock.model';
import { StockStatusBadgeComponent } from '../../pharmacy-stock-components/stock-status-badge/stock-status-badge.component';

@Component({
  selector: 'app-medications-list-card',
  standalone: true,
  imports: [StockStatusBadgeComponent],
  templateUrl: './medications-list-card.component.html',
  styleUrl: './medications-list-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MedicationsListCardComponent {

  readonly medications     = input.required<MedicamentReservation[]>();
  readonly stockItems      = input<StockAlertItem[]>([]);
  // Emet le nom du medicament clique, ou null pour naviguer vers tout le stock.
  readonly navigateToStock = output<string | null>();

  // Cherche le stock par medicamentId (les deux sont des strings issus du meme backend).
  getStockForMed(medicamentId: string): StockAlertItem | undefined {
    return this.stockItems().find(s => s.medicamentId === medicamentId);
  }

  // Emet le nom pour que le parent navigue vers /stock?search=nom.
  naviguerVersMedicament(event: MouseEvent, nom: string): void {
    event.stopPropagation();
    this.navigateToStock.emit(nom);
  }

  // Emet null pour naviguer vers tout le stock sans filtre.
  naviguerVersStockComplet(event: MouseEvent): void {
    event.stopPropagation();
    this.navigateToStock.emit(null);
  }
}