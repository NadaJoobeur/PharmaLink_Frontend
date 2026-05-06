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
  private readonly importantStorageKey = 'pharmacy-notifications-important';

  readonly loading = this.notificationService.loading;
  readonly error = this.notificationService.error;
  readonly notifications = this.notificationService.notifications;
  readonly pendingDeleteNotification = signal<Notification | null>(null);
  readonly importantIds = signal<ReadonlySet<string>>(this.loadImportantIds());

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

  getImportantTooltip(notificationId: string): string {
    return this.isImportant(notificationId)
      ? 'Retirer des importantes'
      : 'Marquer comme importante';
  }

  isImportant(notificationId: string): boolean {
    return this.importantIds().has(notificationId);
  }

  openNotification(notification: Notification): void {
    if (this.pendingDeleteNotification()) {
      return;
    }

    if (!notification.isRead) {
      this.notificationService.markAsRead(notification.id).subscribe({
        error: () => {
          // Le service restaure l'etat en cas d'erreur.
        }
      });
    }

    this.navigateFromNotification(notification);
  }

  toggleImportant(notificationId: string, event: MouseEvent): void {
    event.stopPropagation();

    const next = new Set(this.importantIds());

    if (next.has(notificationId)) {
      next.delete(notificationId);
    } else {
      next.add(notificationId);
    }

    this.importantIds.set(next);
    this.persistImportantIds(next);
  }

  toggleRead(notification: Notification, event: MouseEvent): void {
    event.stopPropagation();

    const request$ = notification.isRead
      ? this.notificationService.markAsUnread(notification.id)
      : this.notificationService.markAsRead(notification.id);

    request$.subscribe({
      error: () => {
        // Le service restaure l'etat en cas d'erreur.
      }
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
        this.removeImportant(notification.id);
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

  private removeImportant(notificationId: string): void {
    if (!this.importantIds().has(notificationId)) {
      return;
    }

    const next = new Set(this.importantIds());
    next.delete(notificationId);
    this.importantIds.set(next);
    this.persistImportantIds(next);
  }

  private loadImportantIds(): ReadonlySet<string> {
    if (typeof localStorage === 'undefined') {
      return new Set<string>();
    }

    try {
      const raw = localStorage.getItem(this.importantStorageKey);

      if (!raw) {
        return new Set<string>();
      }

      const parsed = JSON.parse(raw);

      if (!Array.isArray(parsed)) {
        return new Set<string>();
      }

      return new Set(parsed.filter((value): value is string => typeof value === 'string'));
    } catch {
      return new Set<string>();
    }
  }

  private persistImportantIds(ids: ReadonlySet<string>): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    localStorage.setItem(this.importantStorageKey, JSON.stringify([...ids]));
  }
}
