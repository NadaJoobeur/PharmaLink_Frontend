import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stock-search-filter-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stock-search-filter-bar.component.html',
  styleUrl: './stock-search-filter-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StockSearchFilterBarComponent {
  readonly value = input<string>('');
  readonly placeholder = input<string>('Rechercher par nom, DCI, laboratoire...');
  readonly valueChange = output<string>();

  onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.valueChange.emit(target.value);
  }

  clearSearch(): void {
    this.valueChange.emit('');
  }
}

