import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stock-empty-state',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stock-empty-state.component.html',
  styleUrl: './stock-empty-state.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StockEmptyStateComponent {
  readonly title = input<string>('Aucun médicament trouvé');
  readonly message = input<string>('Aucun résultat ne correspond à votre recherche ou au filtre sélectionné.');
}
