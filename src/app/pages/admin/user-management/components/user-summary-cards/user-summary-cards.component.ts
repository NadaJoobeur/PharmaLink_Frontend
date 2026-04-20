import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LucideAngularModule, ShieldCheck, Stethoscope, User, UserCheck, Users } from 'lucide-angular';

@Component({
  selector: 'app-user-summary-cards',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './user-summary-cards.component.html',
  styleUrl: './user-summary-cards.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserSummaryCardsComponent {
  readonly adminIcon = ShieldCheck;
  readonly assistantIcon = UserCheck;
  readonly usersIcon = Users;
  readonly stethoscopeIcon = Stethoscope;
  readonly patientIcon = User;

  readonly all = input.required<number>();
  readonly admins = input.required<number>();
  readonly assistants = input.required<number>();
  readonly pharmacists = input.required<number>();
  readonly patients = input.required<number>();
}
