import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  AlertTriangle,
  Check,
  BellOff,
  CheckCircle2,
  Info,
  LucideAngularModule,
  Trash2,
  X,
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
  private readonly selectedNotificationState = signal<PatientNotification | null>(null);

  protected readonly bellOffIcon = BellOff;
  protected readonly trashIcon = Trash2;
  protected readonly checkIcon = Check;
  protected readonly closeIcon = X;
  protected readonly hasUnread = computed(() => this.facade.unreadCount() > 0);
  protected readonly selectedNotification = computed(() => this.selectedNotificationState());
  protected readonly modalVisible = computed(() => this.selectedNotificationState() !== null);

  ui(type: NotificationType): NotificationUiConfig {
    return NOTIFICATION_CONFIG[type];
  }

  typeLabel(type: NotificationType): string {
    switch (type) {
      case 'warning':
        return 'Alerte';
      case 'info':
        return 'Reservation';
      case 'error':
        return 'Erreur';
      case 'success':
      default:
        return 'Information';
    }
  }

  openNotification(notification: PatientNotification): void {
    this.facade.markNotificationRead(notification.id);
    this.selectedNotificationState.set(notification);
  }

  closeNotificationDetails(): void {
    this.selectedNotificationState.set(null);
  }

  markAllRead(): void {
    this.facade.markAllNotificationsRead();
  }

  openReservationFromDetails(): void {
    const selected = this.selectedNotificationState();
    if (!selected?.reservationId) {
      return;
    }

    void this.router.navigate(['/patient/reservation', selected.reservationId]);
    this.closeNotificationDetails();
  }

  deleteNotification(event: MouseEvent, notificationId: string): void {
    event.stopPropagation();
    this.facade.deleteNotification(notificationId);
  }

  deleteSelectedNotification(): void {
    const selected = this.selectedNotificationState();
    if (!selected) {
      return;
    }

    this.facade.deleteNotification(selected.id);
    this.closeNotificationDetails();
  }
}
