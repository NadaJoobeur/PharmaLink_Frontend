import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import {
  ADMIN_ASSISTANT_STATUS_LABELS,
  ADMIN_USER_DISPLAY_STATUS_LABELS,
  ADMIN_USER_ROLE_LABELS,
  resolveAdminUserDisplayStatus
} from '../../../../../../core/admin/constants/admin-user.constants';
import { AdminUserDetail } from '../../../../../../core/admin/models/admin-user-detail.model';
import { AdminAssistantPermission } from '../../../../../../core/admin/models/admin-user.types';
import { environment } from '../../../../../../environments/environment';
import {
  ADMIN_USER_DISPLAY_STATUS_BADGE_STYLES,
  ADMIN_USER_ROLE_BADGE_STYLES,
  AdminUserBadgeStyle
} from '../../constants/user-badge.constants';
import { AdminStatusBadgeComponent } from '../../../../../shared/components/admin/admin-status-badge/admin-status-badge.component';

@Component({
  selector: 'app-admin-user-detail-sections',
  standalone: true,
  imports: [DatePipe, AdminStatusBadgeComponent],
  templateUrl: './admin-user-detail-sections.component.html',
  styleUrl: './admin-user-detail-sections.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminUserDetailSectionsComponent {
  readonly user = input.required<AdminUserDetail>();
  readonly roleBadgeStyles = ADMIN_USER_ROLE_BADGE_STYLES;

  private readonly permissionLabels: Record<AdminAssistantPermission, string> = {
    RESERVATIONS: 'Reservations',
    STOCK: 'Stock',
    NOTIFICATIONS: 'Notifications',
    RECLAMATIONS: 'Reclamations'
  };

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

  getAssistantStatusLabel(status: AdminUserDetail['statutAssistant']): string {
    return status ? ADMIN_ASSISTANT_STATUS_LABELS[status] : 'Non applicable';
  }

  getBooleanLabel(value: boolean | null): string {
    if (value === null) {
      return 'Non applicable';
    }

    return value ? 'Oui' : 'Non';
  }

  formatPermissions(permissions: AdminUserDetail['permissions']): string {
    if (!permissions || permissions.length === 0) {
      return 'Aucune permission';
    }

    return permissions.map((permission) => this.permissionLabels[permission]).join(', ');
  }

  // Retourne l url complete de la photo si elle existe.
  getPhotoUrl(photoPath: string | null): string | null {
    if (!photoPath || photoPath.trim().length === 0) {
      return null;
    }

    if (photoPath.startsWith('http://') || photoPath.startsWith('https://')) {
      return photoPath;
    }

    return `${environment.apiBaseUrl}/uploads/${photoPath}`;
  }
}
