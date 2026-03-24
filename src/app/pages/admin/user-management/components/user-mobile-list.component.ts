import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { AppUser } from '../../../../core/admin/models/user.model';
import { AdminStatusBadgeComponent } from '../../../../shared/components/admin/admin-status-badge/admin-status-badge.component';
import { UserRoleLabelPipe } from '../../../../shared/pipes/user-role-label.pipe';

@Component({
  selector: 'app-user-mobile-list',
  standalone: true,
  imports: [AdminStatusBadgeComponent, UserRoleLabelPipe],
  templateUrl: './user-mobile-list.component.html',
  styleUrl: './user-mobile-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserMobileListComponent {
  readonly users = input.required<ReadonlyArray<AppUser>>();

  readonly toggle = output<string>();

  getRoleBgClass(role: AppUser['role']): string {
    return role === 'pharmacien' ? 'status-teal-bg' : 'status-blue-bg';
  }

  getRoleTextClass(role: AppUser['role']): string {
    return role === 'pharmacien' ? 'status-teal-text' : 'status-blue-text';
  }

  getActivityBgClass(isActive: boolean): string {
    return isActive ? 'status-success-bg' : 'status-warning-bg';
  }

  getActivityTextClass(isActive: boolean): string {
    return isActive ? 'status-success-text' : 'status-warning-text';
  }

  getActivityLabel(isActive: boolean): string {
    return isActive ? 'Actif' : 'Inactif';
  }
}
