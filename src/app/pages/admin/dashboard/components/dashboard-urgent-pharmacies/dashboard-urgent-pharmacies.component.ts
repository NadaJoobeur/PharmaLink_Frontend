import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { DashboardUrgencyLevel, DashboardUrgentPharmacy } from '../../../../../../core/admin/models/admin-dashboard.model';

@Component({
  selector: 'app-dashboard-urgent-pharmacies',
  standalone: true,
  imports: [],
  templateUrl: './dashboard-urgent-pharmacies.component.html',
  styleUrl: './dashboard-urgent-pharmacies.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardUrgentPharmaciesComponent {
  readonly pharmacies = input.required<ReadonlyArray<DashboardUrgentPharmacy>>();
  readonly manage     = output<void>();

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('fr-TN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  urgencyLabel(level: Exclude<DashboardUrgencyLevel, 'critical'>): string {
    const map: Record<typeof level, string> = {
      high:   'Urgente',
      medium: 'Modérée',
      low:    'Normale'
    };
    return map[level];
  }
}
