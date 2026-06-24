import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import {
  AlertTriangle,
  Check,
  BellOff,
  CheckCircle2,
  Info,
  LucideAngularModule,
  Mail,
  Trash2
} from 'lucide-angular';
import { map } from 'rxjs';

import { PatientAppFacade } from '../../../../../core/patient/facades/patient-app.facade';
import {
  NotificationType,
  PatientNotification
} from '../../../../../core/patient/models/notification.model';
import { PatientApprovisionnementNotificationModalComponent } from '../../../../components/patient-components/patient-approvisionnement-notification-modal/patient-approvisionnement-notification-modal.component';
import { PatientNotificationDetailModalComponent } from '../../../../components/patient-components/patient-notification-detail-modal/patient-notification-detail-modal.component';

interface NotificationUiConfig {
  readonly icon: typeof CheckCircle2;
  readonly color: string;
  readonly background: string;
}

type PatientNotificationFilter = 'all' | 'reservation' | 'approvisionnement' | 'reclamation';

interface NotificationFilterOption {
  readonly value: PatientNotificationFilter;
  readonly label: string;
}

const NOTIFICATION_CONFIG: Readonly<Record<NotificationType, NotificationUiConfig>> = {
  success: { icon: CheckCircle2, color: '#16A34A', background: '#DCFCE7' },
  warning: { icon: AlertTriangle, color: '#D97706', background: '#FEF3C7' },
  info: { icon: Info, color: '#2563EB', background: '#DBEAFE' },
  error: { icon: AlertTriangle, color: '#DC2626', background: '#FEE2E2' }
};

const NOTIFICATION_FILTERS: ReadonlyArray<NotificationFilterOption> = [
  { value: 'all', label: 'Tous' },
  { value: 'reservation', label: 'R\u00e9servations' },
  { value: 'approvisionnement', label: 'Demandes' },
  { value: 'reclamation', label: 'R\u00e9clamations' }
];

@Component({
  selector: 'app-patient-notifications-page',
  standalone: true,
  imports: [
    LucideAngularModule,
    PatientNotificationDetailModalComponent,
    PatientApprovisionnementNotificationModalComponent
  ],
  templateUrl: './patient-notifications-page.component.html',
  styleUrl: './patient-notifications-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientNotificationsPageComponent {
  readonly facade = inject(PatientAppFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly selectedNotificationState = signal<PatientNotification | null>(null);
  private readonly activeFilterState = signal<PatientNotificationFilter>('all');
  private readonly routeNotificationId = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('notificationId'))),
    { initialValue: this.route.snapshot.queryParamMap.get('notificationId') }
  );

  protected readonly bellOffIcon = BellOff;
  protected readonly trashIcon = Trash2;
  protected readonly checkIcon = Check;
  protected readonly mailIcon = Mail;
  protected readonly filters = NOTIFICATION_FILTERS;
  protected readonly activeFilter = this.activeFilterState.asReadonly();
  protected readonly hasUnread = computed(() => this.facade.unreadCount() > 0);
  protected readonly filteredNotifications = computed(() => {
    const filter = this.activeFilterState();
    const notifications = this.facade.notifications();

    if (filter === 'all') {
      return notifications;
    }

    return notifications.filter((notification) => notification.kind === filter);
  });
  protected readonly selectedNotification = computed(() => this.selectedNotificationState());
  protected readonly modalVisible = computed(() => this.selectedNotificationState() !== null);
  protected readonly isApprovisionnementNotification = computed(
    () => this.selectedNotificationState()?.kind === 'approvisionnement'
  );

  constructor() {
    effect(() => {
      const notificationId = this.routeNotificationId();

      if (!notificationId) {
        return;
      }

      const notification = this.facade.notifications().find((item) => item.id === notificationId);
      if (!notification) {
        return;
      }

      this.openNotification(notification);
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { notificationId: null },
        queryParamsHandling: 'merge',
        replaceUrl: true
      });
    });
  }

  ui(type: NotificationType): NotificationUiConfig {
    return NOTIFICATION_CONFIG[type];
  }

  setActiveFilter(filter: PatientNotificationFilter): void {
    this.activeFilterState.set(filter);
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

  getToggleTooltip(notification: PatientNotification): string {
    return notification.read ? 'Marquer comme non lu' : 'Marquer comme lu';
  }

  toggleNotificationReadState(
    event: MouseEvent,
    notification: PatientNotification
  ): void {
    event.stopPropagation();
    this.facade.toggleNotificationReadState(notification.id);

    if (this.selectedNotificationState()?.id === notification.id) {
      this.selectedNotificationState.set({
        ...notification,
        read: !notification.read
      });
    }
  }

  deleteNotification(event: MouseEvent, notificationId: string): void {
    event.stopPropagation();
    this.facade.deleteNotification(notificationId);

    if (this.selectedNotificationState()?.id === notificationId) {
      this.closeNotificationDetails();
    }
  }

  deleteSelectedNotification(notificationId: string): void {
    this.facade.deleteNotification(notificationId);
    this.closeNotificationDetails();
  }
}
