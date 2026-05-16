import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { Notification, NotificationType } from '../../../../../core/pharmacy/notifications/models/pharmacy-notification.model';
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
  readonly important = input<boolean>(false);

  readonly open = output<Notification>();
  readonly delete = output<string>();
  readonly toggleRead = output<string>();
  readonly toggleImportant = output<string>();

  readonly showDeleteConfirm = signal(false);
  readonly timeAgo = timeAgo;

  getSenderLabel(type: NotificationType): string {
    const map: Record<NotificationType, string> = {
      reservation: 'Reservations',
      stock: 'Stock',
      reclamation: 'Réclamations',
    };

    return map[type] ?? 'Notifications';
  }

  getPreview(notification: Notification): string {
    const title = notification.title.trim();
    const message = notification.message.trim();

    if (!message) {
      return title;
    }

    return `${title} — ${message}`;
  }

  getToggleTooltip(notification: Notification): string {
    return notification.isRead ? 'Marquer comme non lu' : 'Marquer comme lu';
  }

  getImportantTooltip(): string {
    return this.important() ? 'Retirer des importantes' : 'Marquer comme importante';
  }

  onOpen(): void {
    if (this.showDeleteConfirm()) {
      return;
    }

    this.open.emit(this.notification());
  }

  onDeleteClick(event: MouseEvent): void {
    event.stopPropagation();
    this.showDeleteConfirm.set(true);
  }

  onToggleReadClick(event: MouseEvent): void {
    event.stopPropagation();
    this.toggleRead.emit(this.notification().id);
  }

  onToggleImportantClick(event: MouseEvent): void {
    event.stopPropagation();
    this.toggleImportant.emit(this.notification().id);
  }

  cancelDelete(): void {
    this.showDeleteConfirm.set(false);
  }

  confirmDelete(): void {
    this.showDeleteConfirm.set(false);
    this.delete.emit(this.notification().id);
  }
}

