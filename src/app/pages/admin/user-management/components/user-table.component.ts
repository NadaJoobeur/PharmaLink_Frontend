import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideAngularModule, Mail, MapPin, Pencil, Phone, ToggleLeft, ToggleRight, Trash2 } from 'lucide-angular';

import { AppUser } from '../../../../../core/admin/models/user.model';
import { USER_ROLE_LABELS } from '../../../../../core/admin/models/user-management.model';
import { FormatDatePipe } from '../../../../shared/pipes/format-date.pipe';

@Component({
  selector: 'app-user-table',
  standalone: true,
  imports: [FormatDatePipe, LucideAngularModule],
  templateUrl: './user-table.component.html',
  styleUrl: './user-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserTableComponent {
  readonly mailIcon = Mail;
  readonly phoneIcon = Phone;
  readonly mapPinIcon = MapPin;
  readonly pencilIcon = Pencil;
  readonly toggleLeftIcon = ToggleLeft;
  readonly toggleRightIcon = ToggleRight;
  readonly trashIcon = Trash2;

  readonly users = input.required<ReadonlyArray<AppUser>>();

  readonly edit = output<AppUser>();
  readonly delete = output<string>();
  readonly toggle = output<string>();

  getRoleClass(role: AppUser['role']): string {
    return `user-table__role-badge--${role}`;
  }

  getRoleLabel(role: AppUser['role']): string {
    return USER_ROLE_LABELS[role];
  }
}