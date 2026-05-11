import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ArrowRight, LucideAngularModule } from 'lucide-angular';

import { DashboardCriticalAlert } from '../../../../../../core/admin/models/admin-dashboard.model';

@Component({
  selector: 'app-dashboard-alert-banner',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './dashboard-alert-banner.component.html',
  styleUrl: './dashboard-alert-banner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardAlertBannerComponent {
  readonly alerts = input.required<ReadonlyArray<DashboardCriticalAlert>>();
  readonly navigate = output<string>();

  readonly arrowIcon = ArrowRight;

  getLabel(type: DashboardCriticalAlert['type']): string {
    const labels: Record<DashboardCriticalAlert['type'], string> = {
      blocked_reservations: 'réservation(s) bloquée(s) sans action pharmacien',
      urgent_reclamations: 'réclamation(s) critique(s) non traitée(s)',
      overdue_pharmacies: 'pharmacie(s) inscrite(s) en attente de validation'
    };
    return labels[type];
  }
}