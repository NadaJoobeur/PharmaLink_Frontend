import {
  ChangeDetectionStrategy,
  Component,
  input,
  output
} from '@angular/core';

@Component({
  selector: 'app-reservation-search-bar',
  standalone: true,
  templateUrl: './reservation-search-bar.component.html',
  styleUrl: './reservation-search-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReservationSearchBarComponent {

  /** Valeur actuelle du champ */
  readonly value = input<string>('');

  /** Émis à chaque changement */
  readonly valueChange = output<string>();

  /** Handler input */
  onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.valueChange.emit(input.value);
  }

  /** Reset */
  onClear(): void {
    this.valueChange.emit('');
  }
}