import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { LucideAngularModule, MessageSquareWarning } from 'lucide-angular';

import {
  AdminReclamation,
  ADMIN_RECLAMATION_ROLE_LABELS,
  ADMIN_RECLAMATION_STATUS_LABELS,
  ReclamationSourceRole,
  ReclamationStatus
} from '../../../../../core/admin/models/reclamation-management.model';
import { AdminStatusBadgeComponent } from '../../../../shared/components/admin/admin-status-badge/admin-status-badge.component';

interface BadgeStyle {
  readonly bgClass: string;
  readonly textClass: string;
}

@Component({
  selector: 'app-reclamation-management-table',
  standalone: true,
  imports: [DatePipe, LucideAngularModule, AdminStatusBadgeComponent],
  templateUrl: './reclamation-management-table.component.html',
  styleUrl: './reclamation-management-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReclamationManagementTableComponent {
  readonly actionIcon = MessageSquareWarning;

  readonly reclamations = input.required<ReadonlyArray<AdminReclamation>>();
  readonly treat = output<string>();

  getStatusLabel(status: ReclamationStatus): string {
    return ADMIN_RECLAMATION_STATUS_LABELS[status];
  }

  getRoleLabel(role: ReclamationSourceRole): string {
    return ADMIN_RECLAMATION_ROLE_LABELS[role];
  }

  getStatusStyle(status: ReclamationStatus): BadgeStyle {
    if (status === 'traitee') {
      return { bgClass: 'status-success-bg', textClass: 'status-success-text' };
    }

    if (status === 'en_cours') {
      return { bgClass: 'status-warning-bg', textClass: 'status-warning-text' };
    }

    return { bgClass: 'status-blue-bg', textClass: 'status-blue-text' };
  }

  getActionLabel(status: ReclamationStatus): string {
    return status === 'traitee' ? 'Voir' : 'Traiter';
  }

  getActionAriaLabel(reclamation: AdminReclamation): string {
    return reclamation.status === 'traitee'
      ? 'Consulter la reclamation ' + reclamation.id
      : 'Traiter la reclamation ' + reclamation.id;
  }

  getRoleClass(role: ReclamationSourceRole): string {
    if (role === 'patient') {
      return 'reclamation-management-table__role reclamation-management-table__role--patient';
    }

    if (role === 'pharmacien') {
      return 'reclamation-management-table__role reclamation-management-table__role--pharmacien';
    }

    return 'reclamation-management-table__role reclamation-management-table__role--assistant';
  }
}
