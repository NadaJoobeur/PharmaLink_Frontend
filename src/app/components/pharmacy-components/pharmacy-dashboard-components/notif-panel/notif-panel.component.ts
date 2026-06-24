import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import {
  extractReclamationReferenceId,
  getDashboardNotificationKey,
  Notification,
  NotificationType,
} from '../../../../../core/pharmacy/notifications/models/pharmacy-notification.model';
import { PharmacyNotificationService } from '../../../../../core/pharmacy/notifications/services/pharmacy-notification.service';
import { formatNotificationTimeAgo } from '../../../../utils/notif-panel.utils';

@Component({
  selector: 'app-notif-panel',
  standalone: true,
  imports: [],
  templateUrl: './notif-panel.component.html',
  styleUrl: './notif-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NotifPanelComponent {
  private readonly router = inject(Router);
  private readonly notificationService = inject(PharmacyNotificationService);

  readonly loading = this.notificationService.loading;
  readonly error = this.notificationService.error;
  readonly notifications = this.notificationService.notifications;
  readonly pendingDeleteNotification = signal<Notification | null>(null);

  readonly unreadNotifications = computed(() =>
    this.buildDashboardNotifications(
      this.notifications().filter((notification) => !notification.isRead)
    ).slice(0, 5)
  );

  readonly unreadCount = this.notificationService.unreadCount;
  readonly hasNotifications = computed(() => this.unreadNotifications().length > 0);

  constructor() {
    this.notificationService.initialize();
  }

  getSenderLabel(type: NotificationType): string {
    const map: Record<NotificationType, string> = {
      reservation: 'Reservations',
      approvisionnement: 'Approvisionnements',
      stock: 'Stock',
      reclamation: 'Reclamations',
    };

    return map[type] ?? 'Notifications';
  }

  getPreview(notification: Notification): string {
    const title = notification.title.trim();
    const message = notification.message.trim();

    if (!message) {
      return title;
    }

    return `${title} - ${message}`;
  }

  getToggleTooltip(notification: Notification): string {
    return notification.isRead ? 'Marquer comme non lu' : 'Marquer comme lu';
  }

  openNotification(notification: Notification): void {
    if (this.pendingDeleteNotification()) {
      return;
    }

    if (!notification.isRead) {
      this.notificationService.markAsRead(notification.id).subscribe({
        error: () => {}
      });
    }

    this.navigateFromNotification(notification);
  }

  toggleRead(notification: Notification, event: MouseEvent): void {
    event.stopPropagation();

    const request$ = notification.isRead
      ? this.notificationService.markAsUnread(notification.id)
      : this.notificationService.markAsRead(notification.id);

    request$.subscribe({
      error: () => {}
    });
  }

  requestDeleteNotification(notification: Notification, event: MouseEvent): void {
    event.stopPropagation();
    this.pendingDeleteNotification.set(notification);
  }

  cancelDeleteNotification(): void {
    this.pendingDeleteNotification.set(null);
  }

  confirmDeleteNotification(): void {
    const notification = this.pendingDeleteNotification();

    if (!notification) {
      return;
    }

    this.notificationService.delete(notification.id).subscribe({
      next: () => {
        this.pendingDeleteNotification.set(null);
      },
      error: () => {
        this.pendingDeleteNotification.set(null);
      }
    });
  }

  onViewAll(): void {
    this.router.navigate(['/pharmacy/notifications']);
  }

  formatTimeAgo(value: string): string {
    return formatNotificationTimeAgo(value);
  }

  private navigateFromNotification(notification: Notification): void {
    if (notification.type === 'reservation' && notification.referenceId) {
      this.router.navigate(['/pharmacy/reservations', notification.referenceId]);
      return;
    }

    if (notification.type === 'approvisionnement') {
      if (notification.referenceId != null) {
        void this.router.navigateByUrl(
          `/pharmacy/approvisionnements?approvisionnementId=${encodeURIComponent(String(notification.referenceId))}`
        );
        return;
      }

      void this.router.navigateByUrl('/pharmacy/approvisionnements');
      return;
    }

    if (notification.type === 'stock') {
      this.router.navigate(['/pharmacy/stock']);
      return;
    }

    if (notification.type === 'reclamation') {
      const reclamationId = extractReclamationReferenceId(notification);

      this.router.navigate(['/pharmacy/reclamations'], {
        queryParams: reclamationId != null
          ? { history: 'open', highlight: String(reclamationId) }
          : { history: 'open' }
      });
      return;
    }

    this.router.navigate(['/pharmacy/notifications']);
  }

  private buildDashboardNotifications(notifications: readonly Notification[]): Notification[] {
    const ordered = [...notifications].sort(
      (left, right) =>
        new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
    );

    const deduped = new Map<string, Notification>();

    for (const notification of ordered) {
      const key = getDashboardNotificationKey(notification);

      if (!deduped.has(key)) {
        deduped.set(key, notification);
      }
    }

    return [...deduped.values()];
  }
}
