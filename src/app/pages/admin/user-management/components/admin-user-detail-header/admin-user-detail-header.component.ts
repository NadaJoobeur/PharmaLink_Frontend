import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideAngularModule, SquarePen, Trash2 } from 'lucide-angular';

import {
  ADMIN_USER_DISPLAY_STATUS_LABELS,
  ADMIN_USER_ROLE_LABELS,
  resolveAdminUserDisplayStatus
} from '../../../../../../core/admin/constants/admin-user.constants';
import { AdminUserDetail } from '../../../../../../core/admin/models/admin-user-detail.model';
import {
  ADMIN_USER_DISPLAY_STATUS_BADGE_STYLES,
  ADMIN_USER_ROLE_BADGE_STYLES,
  AdminUserBadgeStyle
} from '../../constants/user-badge.constants';
import { AdminBackButtonComponent } from '../../../../../shared/components/back-button/back-button.component';
import { AdminStatusBadgeComponent } from '../../../../../shared/components/admin/admin-status-badge/admin-status-badge.component';

@Component({
  selector: 'app-admin-user-detail-header',
  standalone: true,
  imports: [LucideAngularModule, AdminBackButtonComponent, AdminStatusBadgeComponent],
  templateUrl: './admin-user-detail-header.component.html',
  styleUrl: './admin-user-detail-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminUserDetailHeaderComponent {
  readonly roleBadgeStyles = ADMIN_USER_ROLE_BADGE_STYLES;
  readonly editIcon = SquarePen;
  readonly deleteIcon = Trash2;

  readonly user = input.required<AdminUserDetail>();
  readonly editEnabled = input<boolean>(false);
  readonly deleteEnabled = input<boolean>(false);

  readonly back = output<void>();
  readonly edit = output<void>();
  readonly delete = output<void>();

  getRoleLabel(role: AdminUserDetail['role']): string {
    return ADMIN_USER_ROLE_LABELS[role];
  }

  getStatusLabel(user: AdminUserDetail): string {
    const status = resolveAdminUserDisplayStatus(user.displayStatus, user.statut);
    return ADMIN_USER_DISPLAY_STATUS_LABELS[status];
  }

  getStatusStyle(user: AdminUserDetail): AdminUserBadgeStyle {
    const status = resolveAdminUserDisplayStatus(user.displayStatus, user.statut);
    return ADMIN_USER_DISPLAY_STATUS_BADGE_STYLES[status];
  }
}
