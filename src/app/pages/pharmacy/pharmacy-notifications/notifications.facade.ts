import { Injectable, computed, inject, signal } from '@angular/core';
import { Notification, NotificationFilter } from '../../../../models/notification.model';
import { NotificationService } from '../../../../services/notifications.service';

@Injectable()
export class NotificationsFacade {

  private readonly notificationService = inject(NotificationService);

  // ── Signals privés ────────────────────────────────────────────────────────
  private readonly _notifications  = signal<Notification[]>([]);
  private readonly _activeFilter   = signal<NotificationFilter>('all');
  private readonly _selectedNotif  = signal<Notification | null>(null);
  private readonly _showModal      = signal<boolean>(false);
  private readonly _isLoading      = signal<boolean>(false);
  private readonly _error          = signal<string | null>(null);

  // ── Signals publics ───────────────────────────────────────────────────────
  readonly activeFilter  = this._activeFilter.asReadonly();
  readonly selectedNotif = this._selectedNotif.asReadonly();
  readonly showModal     = this._showModal.asReadonly();
  readonly isLoading     = this._isLoading.asReadonly();
  readonly error         = this._error.asReadonly();

  // ── Computed ──────────────────────────────────────────────────────────────
  readonly unreadCount = computed(() =>
    this._notifications().filter(n => !n.isRead).length
  );

  readonly filtered = computed(() => {
    const filter = this._activeFilter();
    const all    = this._notifications();

    switch (filter) {
      case 'unread':      return all.filter(n => !n.isRead);
      case 'reservation': return all.filter(n => n.type === 'reservation');
      case 'stock':       return all.filter(n => n.type === 'stock');
      default:            return all;
    }
  });

  readonly hasUnread = computed(() => this.unreadCount() > 0);

  // ── Chargement ────────────────────────────────────────────────────────────
  loadAll(): void {
    this._isLoading.set(true);
    this._error.set(null);

    this.notificationService.getAll().subscribe({
      next: (data) => {
        this._notifications.set(data);
        this._isLoading.set(false);
      },
      error: (err: Error) => {
        this._error.set(err.message);
        this._isLoading.set(false);
      },
    });
  }

  // ── Filtrage ──────────────────────────────────────────────────────────────
  setFilter(filter: NotificationFilter): void {
    this._activeFilter.set(filter);
  }

  // ── Modal ─────────────────────────────────────────────────────────────────
  openDetail(notif: Notification): void {
    this._selectedNotif.set(notif);
    this._showModal.set(true);
    // marquer comme lu si pas encore lu
    if (!notif.isRead) {
      this.markAsRead(notif.id);
    }
  }

  closeDetail(): void {
    this._showModal.set(false);
    this._selectedNotif.set(null);
  }

  // ── Actions ───────────────────────────────────────────────────────────────
  markAsRead(id: string): void {
    this.notificationService.markAsRead(id).subscribe({
      next: (updated) => this._notifications.set(updated),
    });
  }

  markAllRead(): void {
    this.notificationService.markAllRead().subscribe({
      next: (updated) => this._notifications.set(updated),
    });
  }

  delete(id: string): void {
    // fermer la modal si la notif supprimée est celle affichée
    if (this._selectedNotif()?.id === id) {
      this.closeDetail();
    }

    this.notificationService.delete(id).subscribe({
      next: (updated) => this._notifications.set(updated),
    });
  }
}
