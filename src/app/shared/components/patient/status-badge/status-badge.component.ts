import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  LucideAngularModule,
  PackageCheck,
  XCircle
} from 'lucide-angular';

import { ReservationStatus } from '../../../../../core/patient/models/reservation.model';

interface StatusUiConfig {
  readonly label: string;
  readonly color: string;
  readonly background: string;
  readonly icon: typeof Clock;
}

const STATUS_CONFIG: Readonly<Record<ReservationStatus, StatusUiConfig>> = {
  pending: {
    label: 'En attente',
    color: '#2563EB',
    background: '#DBEAFE',
    icon: Clock
  },
  confirmed: {
    label: 'Confirm\u00e9e',
    color: '#16A34A',
    background: '#DCFCE7',
    icon: CheckCircle2
  },
  refused: {
    label: 'Refus\u00e9e',
    color: '#DC2626',
    background: '#FEE2E2',
    icon: XCircle
  },
  cancelled: {
    label: 'Annul\u00e9e',
    color: '#6B7280',
    background: '#F3F4F6',
    icon: Ban
  },
  expired: {
    label: 'Expir\u00e9e',
    color: '#D97706',
    background: '#FEF3C7',
    icon: AlertTriangle
  },
  retrieved: {
    label: 'R\u00e9cup\u00e9r\u00e9e',
    color: '#0EA5A4',
    background: '#CCFBF1',
    icon: PackageCheck
  }
};

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StatusBadgeComponent {
  readonly status = input.required<ReservationStatus>();
  readonly size = input<'sm' | 'md'>('md');

  readonly config = computed(() => STATUS_CONFIG[this.status()]);
  readonly iconSize = computed(() => (this.size() === 'sm' ? 12 : 14));
}