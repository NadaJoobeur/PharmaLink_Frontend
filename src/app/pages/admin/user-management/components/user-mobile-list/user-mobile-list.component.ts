import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideAngularModule, SquarePen, Trash2 } from 'lucide-angular';

import {
  ADMIN_USER_DISPLAY_STATUS_LABELS,
  ADMIN_USER_ROLE_LABELS,
  resolveAdminUserDisplayStatus
} from '../../../../../../core/admin/constants/admin-user.constants';
import { AdminUserSummary } from '../../../../../../core/admin/models/admin-user-summary.model';
import { AdminStatusBadgeComponent } from '../../../../../shared/components/admin/admin-status-badge/admin-status-badge.component';
import { ADMIN_USER_DISPLAY_STATUS_BADGE_STYLES } from '../../constants/user-badge.constants';

@Component({
  selector: 'app-user-mobile-list',
  standalone: true,
  imports: [LucideAngularModule, AdminStatusBadgeComponent],
  templateUrl: './user-mobile-list.component.html',
  styleUrl: './user-mobile-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserMobileListComponent {
  readonly editIcon = SquarePen;
  readonly deleteIcon = Trash2;

  readonly users = input.required<ReadonlyArray<AdminUserSummary>>();
  readonly photoUrls = input<Readonly<Record<number, string | null>>>({});
  readonly open = output<number>();
  readonly edit = output<number>();
  readonly delete = output<AdminUserSummary>();

  getRoleClass(role: AdminUserSummary['role']): string {
    return `user-mobile-list__role-badge--${role.toLowerCase()}`;
  }

  getRoleLabel(role: AdminUserSummary['role']): string {
    return ADMIN_USER_ROLE_LABELS[role];
  }

  getStatusLabel(user: AdminUserSummary): string {
    const status = resolveAdminUserDisplayStatus(user.displayStatus, user.statut);
    return ADMIN_USER_DISPLAY_STATUS_LABELS[status];
  }

  getStatusBgClass(user: AdminUserSummary): string {
    const status = resolveAdminUserDisplayStatus(user.displayStatus, user.statut);
    return ADMIN_USER_DISPLAY_STATUS_BADGE_STYLES[status].bgClass;
  }

  getStatusTextClass(user: AdminUserSummary): string {
    const status = resolveAdminUserDisplayStatus(user.displayStatus, user.statut);
    return ADMIN_USER_DISPLAY_STATUS_BADGE_STYLES[status].textClass;
  }

  // Retourne l URL Blob authentifiee de la photo si elle est deja chargee.
  getPhotoUrl(userId: number): string | null {
    return this.photoUrls()[userId] ?? null;
  }

  // Retourne les initiales a afficher si la photo est absente.
  getInitials(user: AdminUserSummary): string {
    return `${user.prenom.charAt(0)}${user.nom.charAt(0)}`.toUpperCase();
  }

  openEdit(event: Event, userId: number): void {
    event.stopPropagation();
    this.edit.emit(userId);
  }

  requestDelete(event: Event, user: AdminUserSummary): void {
    event.stopPropagation();
    this.delete.emit(user);
  }
  canEdit(user: AdminUserSummary): boolean {
    return resolveAdminUserDisplayStatus(user.displayStatus, user.statut) !== 'EN_ATTENTE_ACTIVATION';
  }

}
