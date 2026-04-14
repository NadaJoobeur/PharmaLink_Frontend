import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideAngularModule, Pencil, ToggleLeft, ToggleRight, Trash2 } from 'lucide-angular';

import { AppUser } from '../../../../../core/admin/models/user.model';
import { USER_ROLE_LABELS } from '../../../../../core/admin/models/user-management.model';

@Component({
  selector: 'app-user-mobile-list',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './user-mobile-list.component.html',
  styleUrl: './user-mobile-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserMobileListComponent {
  readonly pencilIcon = Pencil;
  readonly toggleLeftIcon = ToggleLeft;
  readonly toggleRightIcon = ToggleRight;
  readonly trashIcon = Trash2;

  readonly users = input.required<ReadonlyArray<AppUser>>();

  readonly edit = output<AppUser>();
  readonly delete = output<string>();
  readonly toggle = output<string>();

  getRoleClass(role: AppUser['role']): string {
    return `user-mobile-list__role-badge--${role}`;
  }

  getRoleLabel(role: AppUser['role']): string {
    return USER_ROLE_LABELS[role];
  }
}