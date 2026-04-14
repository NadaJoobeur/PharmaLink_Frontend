import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { inject } from '@angular/core';
import { NotificationItem } from '../../../../../models/notif-panel.model';
import { formatNotificationTimeAgo } from '../../../../utils/notif-panel.utils';

@Component({
  selector: 'app-notif-panel',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './notif-panel.component.html',
  styleUrl: './notif-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NotifPanelComponent {
  private readonly router = inject(Router);

  private readonly notifications = signal<readonly NotificationItem[]>([
    {
      id: 'notif-1',
      type: 'reservation',
      title: 'Nouvelle réservation pour Doliprane 1000 mg',
      createdAt: '2026-03-23T13:10:00',
      isRead: false
    },
    {
      id: 'notif-2',
      type: 'stock',
      title: 'Stock faible pour Augmentin 1 g',
      createdAt: '2026-03-23T12:30:00',
      isRead: false
    },
    {
      id: 'notif-4',
      type: 'reservation',
      title: 'Réservation expirée pour Efferalgan',
      createdAt: '2026-03-23T10:15:00',
      isRead: false
    },
    {
      id: 'notif-5',
      type: 'stock',
      title: 'Rupture détectée pour Ventoline',
      createdAt: '2026-03-23T09:20:00',
      isRead: true
    }
  ]);

  readonly unreadNotifications = computed(() =>
    this.notifications()
      .filter(notification => !notification.isRead)
      .slice(0, 4)
  );

  readonly unreadCount = computed(() =>
    this.notifications().filter(notification => !notification.isRead).length
  );

  readonly hasNotifications = computed(() => this.unreadNotifications().length > 0);

  onViewAll(): void {
    this.router.navigate(['/pharmacy/notifications']);
  }

  formatTimeAgo(value: string): string {
    return formatNotificationTimeAgo(value);
  }
}