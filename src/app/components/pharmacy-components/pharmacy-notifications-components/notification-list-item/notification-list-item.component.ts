import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { Notification, NotificationType } from '../../../../../models/notification.model';
import { timeAgo } from '../../../../utils/reservation.utils';

@Component({
  selector: 'app-notification-list-item',
  standalone: true,
  templateUrl: './notification-list-item.component.html',
  styleUrl: './notification-list-item.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationListItemComponent {
  readonly notification = input.required<Notification>();
  readonly open = output<Notification>();
  readonly delete = output<string>();

  readonly showDeleteConfirm = signal(false);
  readonly timeAgo = timeAgo;

  getTypeClass(type: NotificationType): string {
    const map: Record<NotificationType, string> = {
      reservation: 'notif-item--reservation',
      stock: 'notif-item--stock',
    };
    return map[type] ?? 'notif-item--default';
  }

  getTypeLabel(type: NotificationType): string {
    const map: Record<NotificationType, string> = {
      reservation: 'Reservation',
      stock: 'Stock',
    };
    return map[type];
  }

  onOpen(): void {
    if (this.showDeleteConfirm()) return;
    this.open.emit(this.notification());
  }

  onDeleteClick(event: MouseEvent): void {
    event.stopPropagation();
    this.showDeleteConfirm.set(true);
  }

  cancelDelete(): void {
    this.showDeleteConfirm.set(false);
  }

  confirmDelete(): void {
    this.showDeleteConfirm.set(false);
    this.delete.emit(this.notification().id);
  }
}