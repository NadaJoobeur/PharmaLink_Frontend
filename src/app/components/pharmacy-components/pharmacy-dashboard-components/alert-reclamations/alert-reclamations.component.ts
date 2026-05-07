import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';

import {
  extractReclamationReferenceId,
  getDashboardNotificationKey,
  Notification
} from '../../../../../core/pharmacy/notifications/models/pharmacy-notification.model';
import { PharmacyNotificationService } from '../../../../../core/pharmacy/notifications/services/pharmacy-notification.service';
import { ReclamationDetailService } from '../../../../../core/reclamation/services/reclamation-detail.service';
import { formatNotificationTimeAgo } from '../../../../utils/notif-panel.utils';

interface ReclamationAlertItem {
  readonly notificationId: string;
  readonly reclamationId: string | null;
  readonly preview: string;
  readonly createdAt: string;
  readonly isRead: boolean;
}

@Component({
  selector: 'app-alert-reclamations',
  standalone: true,
  imports: [],
  templateUrl: './alert-reclamations.component.html',
  styleUrl: './alert-reclamations.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AlertReclamationsComponent {
  private readonly router = inject(Router);
  private readonly notificationService = inject(PharmacyNotificationService);
  private readonly reclamationDetailService = inject(ReclamationDetailService);

  readonly loading = signal<boolean>(true);
  readonly error = signal<string | null>(null);
  readonly items = signal<readonly ReclamationAlertItem[]>([]);

  readonly senderLabel = 'Support admin';

  constructor() {
    this.loadUnreadReclamationAlerts();
  }

  get count(): number {
    return this.items().length;
  }

  get hasItems(): boolean {
    return this.items().length > 0;
  }

  openAll(): void {
    this.router.navigate(['/pharmacy/reclamations'], {
      queryParams: { history: 'open' }
    });
  }

  openItem(item: ReclamationAlertItem): void {
    this.markAsReadLocally(item.notificationId);

    if (!item.isRead) {
      this.notificationService.markAsRead(item.notificationId).subscribe({
        error: () => {
          // On garde l'etat local pour une experience plus fluide.
        }
      });
    }

    if (item.reclamationId) {
      this.router.navigate(['/pharmacy/reclamations'], {
        queryParams: {
          history: 'open',
          highlight: item.reclamationId
        }
      });
      return;
    }

    this.router.navigate(['/pharmacy/reclamations'], {
      queryParams: { history: 'open' }
    });
  }

  markItemAsRead(item: ReclamationAlertItem, event: MouseEvent): void {
    event.stopPropagation();

    this.markAsReadLocally(item.notificationId);

    if (!item.isRead) {
      this.notificationService.markAsRead(item.notificationId).subscribe({
        error: () => {
          // On garde la suppression locale de la liste unread.
        }
      });
    }
  }

  deleteItem(item: ReclamationAlertItem, event: MouseEvent): void {
    event.stopPropagation();

    this.removeItemLocally(item.notificationId);

    this.notificationService.delete(item.notificationId).subscribe({
      error: () => {
        // On garde la suppression locale pour une interaction rapide dans le dashboard.
      }
    });
  }

  formatTimeAgo(value: string): string {
    return formatNotificationTimeAgo(value);
  }

  private loadUnreadReclamationAlerts(): void {
    this.loading.set(true);
    this.error.set(null);

    this.notificationService.getAll().pipe(
      map((notifications) =>
        this.buildUnreadReclamationAlerts(
          notifications.filter(
            (notification) => notification.type === 'reclamation' && !notification.isRead
          )
        ).slice(0, 4)
      ),
      switchMap((notifications) => {
        if (notifications.length === 0) {
          return of([] as ReclamationAlertItem[]);
        }

        return forkJoin(
          notifications.map((notification) => this.toAlertItem(notification))
        );
      }),
      catchError(() => {
        this.error.set('Impossible de charger les reponses admin.');
        this.loading.set(false);
        return of([] as ReclamationAlertItem[]);
      })
    ).subscribe((items) => {
      this.items.set(items);
      this.loading.set(false);
    });
  }

  private buildUnreadReclamationAlerts(notifications: readonly Notification[]): Notification[] {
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

  private toAlertItem(notification: Notification) {
    const referenceId = extractReclamationReferenceId(notification);
    const reclamationId = referenceId != null ? String(referenceId) : null;

    if (!reclamationId) {
      return of({
        notificationId: notification.id,
        reclamationId: null,
        preview: this.buildPreview(notification.message),
        createdAt: notification.createdAt,
        isRead: notification.isRead
      } satisfies ReclamationAlertItem);
    }

    return this.reclamationDetailService.getById(reclamationId).pipe(
      map((detail) => ({
        notificationId: notification.id,
        reclamationId,
        preview: this.buildPreview(detail.response || notification.message),
        createdAt: detail.respondedAt || notification.createdAt,
        isRead: notification.isRead
      }) satisfies ReclamationAlertItem),
      catchError(() =>
        of({
          notificationId: notification.id,
          reclamationId,
          preview: this.buildPreview(notification.message),
          createdAt: notification.createdAt,
          isRead: notification.isRead
        } satisfies ReclamationAlertItem)
      )
    );
  }

  private buildPreview(value: string): string {
    return value.replace(/\s+/g, ' ').trim();
  }

  private markAsReadLocally(notificationId: string): void {
    this.removeItemLocally(notificationId);
  }

  private removeItemLocally(notificationId: string): void {
    this.items.update((items) => items.filter((item) => item.notificationId !== notificationId));
  }
}
