import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Building2, Clock3, LucideAngularModule, Users } from 'lucide-angular';

export type AdminStatCardIconKey = 'building' | 'clock' | 'users';
export type AdminStatCardTone = 'neutral' | 'teal' | 'warning' | 'blue';

@Component({
  selector: 'app-admin-stat-card',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './admin-stat-card.component.html',
  styleUrl: './admin-stat-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminStatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly trend = input<string>('');
  readonly iconKey = input<AdminStatCardIconKey>('building');
  readonly tone = input<AdminStatCardTone>('neutral');

  readonly buildingIcon = Building2;
  readonly clockIcon = Clock3;
  readonly usersIcon = Users;
}
