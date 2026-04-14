import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { LucideAngularModule, Pencil, Trash2 } from 'lucide-angular';

import {
  AdminMedication,
  AdminMedicationStockLevel,
  ADMIN_MEDICATION_STOCK_LABELS
} from '../../../../../core/admin/models/medication-management.model';
import { AdminStatusBadgeComponent } from '../../../../shared/components/admin/admin-status-badge/admin-status-badge.component';

interface StatusBadgeStyle {
  readonly bgClass: string;
  readonly textClass: string;
}

@Component({
  selector: 'app-medication-management-table',
  standalone: true,
  imports: [DatePipe, DecimalPipe, LucideAngularModule, AdminStatusBadgeComponent],
  templateUrl: './medication-management-table.component.html',
  styleUrl: './medication-management-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MedicationManagementTableComponent {
  readonly editIcon = Pencil;
  readonly deleteIcon = Trash2;

  readonly medications = input.required<ReadonlyArray<AdminMedication>>();

  readonly edit = output<string>();
  readonly delete = output<string>();

  getStatusLabel(level: AdminMedicationStockLevel): string {
    return ADMIN_MEDICATION_STOCK_LABELS[level];
  }

  getStatusStyle(level: AdminMedicationStockLevel): StatusBadgeStyle {
    if (level === 'disponible') {
      return { bgClass: 'status-success-bg', textClass: 'status-success-text' };
    }

    if (level === 'faible') {
      return { bgClass: 'status-warning-bg', textClass: 'status-warning-text' };
    }

    return { bgClass: 'status-danger-bg', textClass: 'status-danger-text' };
  }
}