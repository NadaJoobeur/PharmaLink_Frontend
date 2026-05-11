import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import { DashboardUrgentReclamation } from '../../../../../../core/admin/models/admin-dashboard.model';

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
  readonly open         = output<string>();
  readonly remove       = output<string>();
  readonly maxRows = 4;
  readonly total = computed(() => this.reclamations().length);
  readonly visibleReclamations = computed(() => this.reclamations().slice(0, this.maxRows));

  buildPreview(reclamation: DashboardUrgentReclamation): string {
    const preview = reclamation.message.replace(/\s+/g, ' ').trim();
    return `${reclamation.claimType} - ${preview}`;
  }

  formatTimeAgo(iso: string): string {
    const createdAt = new Date(iso).getTime();

    if (Number.isNaN(createdAt)) {
      return 'Il y a 0 min';
    }

    const diffMinutes = Math.max(0, Math.floor((Date.now() - createdAt) / 60_000));

    if (diffMinutes < 60) {
      return `Il y a ${diffMinutes} min`;
    }

    const diffHours = Math.floor(diffMinutes / 60);

    if (diffHours < 24) {
      return `Il y a ${diffHours} h`;
    }

    const diffDays = Math.floor(diffHours / 24);
    return `Il y a ${diffDays} j`;
  }
}
