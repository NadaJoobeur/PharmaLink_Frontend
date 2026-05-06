import { Injectable, computed, inject, signal } from '@angular/core';
import {
  getDashboardNotificationKey,
  Notification,
  NotificationFilter
} from '../../../../core/pharmacy/notifications/models/pharmacy-notification.model';
import { PharmacyNotificationService } from '../../../../core/pharmacy/notifications/services/pharmacy-notification.service';

@Injectable()
export class NotificationsFacade {
  private readonly notificationService = inject(PharmacyNotificationService);
  private readonly importantStorageKey = 'pharmacy-notifications-important';

  private readonly _activeFilter = signal<NotificationFilter>('all');
  private readonly _selectedNotif = signal<Notification | null>(null);
  private readonly _showModal = signal<boolean>(false);
  private readonly _importantIds = signal<ReadonlySet<string>>(this.loadImportantIds());

  readonly activeFilter = this._activeFilter.asReadonly();
  readonly selectedNotif = this._selectedNotif.asReadonly();
  readonly showModal = this._showModal.asReadonly();
  readonly isLoading = this.notificationService.loading;
  readonly error = this.notificationService.error;

  readonly displayedNotifications = computed(() =>
    this.buildDisplayedNotifications(this.notificationService.notifications())
  );

  readonly unreadCount = computed(() =>
    this.buildDisplayedNotifications(
      this.notificationService.notifications().filter((notification) => !notification.isRead)
    ).length
  );

  readonly filtered = computed(() => {
    const filter = this._activeFilter();
    const all = this.displayedNotifications();

    switch (filter) {
      case 'unread':
        return all.filter((n) => !n.isRead);
      case 'reservation':
        return all.filter((n) => n.type === 'reservation');
      case 'stock':
        return all.filter((n) => n.type === 'stock');
      case 'reclamation':
        return all.filter((n) => n.type === 'reclamation');
      default:
        return all;
    }
  });

  readonly hasUnread = computed(() => this.unreadCount() > 0);

  loadAll(): void {
    this.notificationService.initialize();
    this.cleanImportantIds(this.notificationService.notifications());
  }

  setFilter(filter: NotificationFilter): void {
    this._activeFilter.set(filter);
  }

  openDetail(notif: Notification): void {
    this._selectedNotif.set(notif);
    this._showModal.set(true);

    if (!notif.isRead) {
      this.markAsRead(notif.id);
    }
  }

  closeDetail(): void {
    this._showModal.set(false);
    this._selectedNotif.set(null);
  }

  markAsRead(id: string): void {
    this.notificationService.markAsRead(id).subscribe({
      next: () => {
        // Etat deja synchronise par le service.
      }
    });
  }

  markAsUnread(id: string): void {
    this.notificationService.markAsUnread(id).subscribe({
      next: () => {
        // Etat deja synchronise par le service.
      }
    });
  }

  toggleReadState(id: string): void {
    const target = this.notificationService.notifications().find((n) => n.id === id);

    if (!target) {
      return;
    }

    if (target.isRead) {
      this.markAsUnread(id);
      return;
    }

    this.markAsRead(id);
  }

  markAllRead(): void {
    this.notificationService.markAllRead().subscribe();
  }

  delete(id: string): void {
    if (this._selectedNotif()?.id === id) {
      this.closeDetail();
    }

    this.removeImportant(id);
    this.notificationService.delete(id).subscribe();
  }

  isImportant(id: string): boolean {
    return this._importantIds().has(id);
  }

  toggleImportant(id: string): void {
    const next = new Set(this._importantIds());

    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }

    this._importantIds.set(next);
    this.persistImportantIds(next);
  }

  private buildDisplayedNotifications(notifications: readonly Notification[]): Notification[] {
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

  private removeImportant(id: string): void {
    if (!this._importantIds().has(id)) {
      return;
    }

    const next = new Set(this._importantIds());
    next.delete(id);
    this._importantIds.set(next);
    this.persistImportantIds(next);
  }

  private cleanImportantIds(notifications: readonly Notification[]): void {
    const validIds = new Set(notifications.map((notification) => notification.id));
    const cleaned = new Set(
      [...this._importantIds()].filter((id) => validIds.has(id))
    );

    this._importantIds.set(cleaned);
    this.persistImportantIds(cleaned);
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
