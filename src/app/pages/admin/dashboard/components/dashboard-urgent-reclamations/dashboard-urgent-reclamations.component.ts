import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { DashboardUrgencyLevel, DashboardUrgentReclamation } from '../../../../../../core/admin/models/admin-dashboard.model';

@Component({
  selector: 'app-dashboard-urgent-reclamations',
  standalone: true,
  imports: [],
  templateUrl: './dashboard-urgent-reclamations.component.html',
  styleUrl: './dashboard-urgent-reclamations.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardUrgentReclamationsComponent {
  readonly reclamations = input.required<ReadonlyArray<DashboardUrgentReclamation>>();
  readonly manage       = output<void>();

  getUrgencyLabel(level: DashboardUrgencyLevel): string {
    const labels: Record<DashboardUrgencyLevel, string> = {
      critical: 'Critique',
      high:     'Haute',
      medium:   'Moyenne',
      low:      'Basse'
    };
    return labels[level];
  }
}
