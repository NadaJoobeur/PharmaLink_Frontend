import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideAngularModule, Mail, Phone, Pencil, Trash2 } from 'lucide-angular';

import {
  ADMIN_USER_DISPLAY_STATUS_LABELS,
  ADMIN_USER_ROLE_LABELS,
  resolveAdminUserDisplayStatus
} from '../../../../../../core/admin/constants/admin-user.constants';
import { AdminUserSummary } from '../../../../../../core/admin/models/admin-user-summary.model';
import { FormatDatePipe } from '../../../../../shared/pipes/format-date.pipe';
import { environment } from '../../../../../../environments/environment';
import { AdminStatusBadgeComponent } from '../../../../../shared/components/admin/admin-status-badge/admin-status-badge.component';
import {
  ADMIN_USER_DISPLAY_STATUS_BADGE_STYLES
} from '../../constants/user-badge.constants';

interface BadgeStyle {
  readonly bgClass: string;
  readonly textClass: string;
}

@Component({
  selector: 'app-user-table',
  standalone: true,
  imports: [FormatDatePipe, LucideAngularModule, AdminStatusBadgeComponent],
  templateUrl: './user-table.component.html',
  styleUrl: './user-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserTableComponent {
  readonly mailIcon = Mail;
  readonly phoneIcon = Phone;
  readonly editIcon = Pencil;
  readonly deleteIcon = Trash2;

  readonly users = input.required<ReadonlyArray<AdminUserSummary>>();
  readonly open = output<number>();
  readonly edit = output<number>();
  readonly delete = output<AdminUserSummary>();

  getRoleClass(role: AdminUserSummary['role']): string {
    return `user-table__role-badge--${role.toLowerCase()}`;
  }

  getRoleLabel(role: AdminUserSummary['role']): string {
    return ADMIN_USER_ROLE_LABELS[role];
  }

  getStatusLabel(user: AdminUserSummary): string {
    const status = resolveAdminUserDisplayStatus(user.displayStatus, user.statut);
    return ADMIN_USER_DISPLAY_STATUS_LABELS[status];
  }

  getRoleStyle(role: AdminUserSummary['role']): BadgeStyle {
    switch (role) {
      case 'PHARMACIEN':
        return { bgClass: 'status-teal-bg', textClass: 'status-teal-text' };
      case 'PATIENT':
        return { bgClass: 'status-blue-bg', textClass: 'status-blue-text' };
      case 'ASSISTANT':
        return { bgClass: 'status-warning-bg', textClass: 'status-warning-text' };
      case 'ADMIN':
      default:
        return { bgClass: 'status-danger-bg', textClass: 'status-danger-text' };
    }
  }

  getStatusStyle(user: AdminUserSummary): BadgeStyle {
    const status = resolveAdminUserDisplayStatus(user.displayStatus, user.statut);
    return ADMIN_USER_DISPLAY_STATUS_BADGE_STYLES[status];
  }

  openEdit(event: Event, userId: number): void {
    event.stopPropagation();
    this.edit.emit(userId);
  }

  requestDelete(event: Event, user: AdminUserSummary): void {
    event.stopPropagation();
    this.delete.emit(user);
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

  // Retourne les initiales a afficher si la photo est absente.
  getInitials(user: AdminUserSummary): string {
    return `${user.prenom.charAt(0)}${user.nom.charAt(0)}`.toUpperCase();
  }

  canEdit(user: AdminUserSummary): boolean {
    return resolveAdminUserDisplayStatus(user.displayStatus, user.statut) !== 'EN_ATTENTE_ACTIVATION';
  }

}
