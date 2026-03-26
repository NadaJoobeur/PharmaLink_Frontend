import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LucideAngularModule, Stethoscope, User, Users } from 'lucide-angular';

@Component({
  selector: 'app-user-summary-cards',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './user-summary-cards.component.html',
  styleUrl: './user-summary-cards.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserSummaryCardsComponent {
  readonly usersIcon = Users;
  readonly stethoscopeIcon = Stethoscope;
  readonly patientIcon = User;

  readonly all = input.required<number>();
  readonly pharmacists = input.required<number>();
  readonly patients = input.required<number>();
}
