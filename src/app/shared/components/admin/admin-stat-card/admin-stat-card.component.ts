import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-admin-stat-card',
  standalone: true,
  templateUrl: './admin-stat-card.component.html',
  styleUrl: './admin-stat-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminStatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly trend = input<string>('');
  readonly icon = input<string>('');
  readonly tone = input<'neutral' | 'teal' | 'warning' | 'blue'>('neutral');
}
