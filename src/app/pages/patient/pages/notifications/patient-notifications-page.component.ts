import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  AlertTriangle,
  BellOff,
  CheckCircle2,
  Info,
  LucideAngularModule,
  XCircle
} from 'lucide-angular';

import { PatientAppFacade } from '../../../../../core/patient/facades/patient-app.facade';
import { NotificationType, PatientNotification } from '../../../../../core/patient/models/notification.model';

interface NotificationUiConfig {
  readonly icon: typeof CheckCircle2;
  readonly color: string;
  readonly background: string;
}

const NOTIFICATION_CONFIG: Readonly<Record<NotificationType, NotificationUiConfig>> = {
  success: { icon: CheckCircle2, color: '#16A34A', background: '#DCFCE7' },
  warning: { icon: AlertTriangle, color: '#D97706', background: '#FEF3C7' },
  info: { icon: Info, color: '#2563EB', background: '#DBEAFE' },
  error: { icon: XCircle, color: '#DC2626', background: '#FEE2E2' }
};

@Component({
  selector: 'app-patient-notifications-page',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './patient-notifications-page.component.html',
  styleUrl: './patient-notifications-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientNotificationsPageComponent {
  readonly facade = inject(PatientAppFacade);
  private readonly router = inject(Router);

  protected readonly bellOffIcon = BellOff;

  ui(type: NotificationType): NotificationUiConfig {
    return NOTIFICATION_CONFIG[type];
  }

  openNotification(notification: PatientNotification): void {
    this.facade.markNotificationRead(notification.id);
    if (notification.reservationId) {
      void this.router.navigate(['/patient/reservation', notification.reservationId]);
    }
  }
}
