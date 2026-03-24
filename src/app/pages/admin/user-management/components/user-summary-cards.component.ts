import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-user-summary-cards',
  standalone: true,
  templateUrl: './user-summary-cards.component.html',
  styleUrl: './user-summary-cards.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserSummaryCardsComponent {
  readonly all = input.required<number>();
  readonly pharmacists = input.required<number>();
  readonly patients = input.required<number>();
}
