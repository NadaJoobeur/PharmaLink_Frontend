import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

@Component({
  selector: 'app-approvisionnement-search-bar',
  standalone: true,
  templateUrl: './approvisionnement-search-bar.component.html',
  styleUrl: './approvisionnement-search-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApprovisionnementSearchBarComponent {
  readonly value = input<string>('');
  readonly valueChange = output<string>();

  onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.valueChange.emit(input.value);
  }

  onClear(): void {
    this.valueChange.emit('');
  }
}
