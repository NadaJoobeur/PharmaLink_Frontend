import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-info-row',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './info-row.component.html',
  styleUrl: './info-row.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InfoRowComponent {
  readonly label = input.required<string>();
  readonly value = input<string | number | null | undefined>('');
  readonly highlight = input<boolean>(false);

  readonly displayValue = computed(() => {
    const currentValue = this.value();

    if (currentValue === null || currentValue === undefined || currentValue === '') {
      return '--';
    }

    return String(currentValue);
  });
}


