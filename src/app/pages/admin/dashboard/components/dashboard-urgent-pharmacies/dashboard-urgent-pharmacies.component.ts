import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  output,
  signal
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval, startWith } from 'rxjs';

import { DashboardUrgencyLevel, DashboardUrgentPharmacy } from '../../../../../../core/admin/models/admin-dashboard.model';
import { AdminStatusBadgeComponent } from '../../../../../shared/components/admin/admin-status-badge/admin-status-badge.component';

@Component({
  selector: 'app-dashboard-urgent-pharmacies',
  standalone: true,
  imports: [AdminStatusBadgeComponent],
  templateUrl: './dashboard-urgent-pharmacies.component.html',
  styleUrl: './dashboard-urgent-pharmacies.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardUrgentPharmaciesComponent {
  readonly pharmacies = input.required<ReadonlyArray<DashboardUrgentPharmacy>>();
  readonly manage = output<void>();
  readonly open = output<string>();

  readonly maxRows = 5;

  private readonly destroyRef = inject(DestroyRef);
  private readonly nowMs = signal(Date.now());

  readonly total = computed(() => this.pharmacies().length);

  readonly visiblePharmacies = computed(() => this.pharmacies().slice(0, this.maxRows));

  readonly statusLabel = 'En attente';
  readonly statusBgClass = 'status-warning-bg';
  readonly statusTextClass = 'status-warning-text';

  constructor() {
    interval(60_000)
      .pipe(startWith(0), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.nowMs.set(Date.now()));
  }

  formatDate(iso: string): string {
    if (!iso) return '—';

    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '—';

    return date.toLocaleDateString('fr-TN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  formatWaitingAge(iso: string): string {
  const createdAtMs = new Date(iso).getTime();
  if (Number.isNaN(createdAtMs)) return '—';

  const totalMinutes = Math.max(0, Math.floor((this.nowMs() - createdAtMs) / 60_000));

  const days = Math.floor(totalMinutes / (24 * 60));
  if (days > 0) {
    return `${days} j`;
  }

  const hours = Math.floor(totalMinutes / 60);
  if (hours > 0) {
    return `${hours} h`;
  }

  return `${totalMinutes} min`;
}


  resolveUrgencyLevel(iso: string): Exclude<DashboardUrgencyLevel, 'critical'> {
    const createdAtMs = new Date(iso).getTime();
    if (Number.isNaN(createdAtMs)) return 'low';

    const totalHours = Math.max(0, Math.floor((this.nowMs() - createdAtMs) / 3_600_000));

    if (totalHours >= 48) return 'high';
    if (totalHours >= 24) return 'medium';
    return 'low';
  }
}
