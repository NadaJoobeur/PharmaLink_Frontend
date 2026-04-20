import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideAngularModule, ArrowLeft, SquarePen, Trash2 } from 'lucide-angular';

import { ADMIN_USER_ROLE_LABELS, ADMIN_USER_STATUS_LABELS } from '../../../../../../core/admin/constants/admin-user.constants';
import { AdminUserDetail } from '../../../../../../core/admin/models/admin-user-detail.model';
import {
  ADMIN_USER_ROLE_BADGE_STYLES,
  ADMIN_USER_STATUS_BADGE_STYLES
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
  readonly statusBadgeStyles = ADMIN_USER_STATUS_BADGE_STYLES;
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

  getStatusLabel(status: AdminUserDetail['statut']): string {
    return ADMIN_USER_STATUS_LABELS[status];
  }
}
