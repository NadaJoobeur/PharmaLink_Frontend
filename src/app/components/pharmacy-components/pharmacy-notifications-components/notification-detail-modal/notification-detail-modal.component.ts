import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Notification, NotificationType } from '../../../../../models/notification.model';

@Component({
  selector: 'app-notification-detail-modal',
  standalone: true,
  templateUrl: './notification-detail-modal.component.html',
  styleUrl: './notification-detail-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationDetailModalComponent {
  readonly visible      = input.required<boolean>();
  readonly notification = input<Notification | null>(null);
  readonly closed       = output<void>();
  readonly deleted      = output<string>();

  formatDate(iso: string): string {
    return new Intl.DateTimeFormat('fr-TN', {
      day: '2-digit', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    }).format(new Date(iso));
  }

  getTypeLabel(type: NotificationType): string {
    const map: Record<NotificationType, string> = {
      reservation: 'Réservation',
      stock:       'Stock',
    };
    return map[type] ?? type;
  }

  getAvatarClass(type: NotificationType): string {
    const map: Record<NotificationType, string> = {
      reservation: 'notif-modal__avatar--reservation',
      stock:       'notif-modal__avatar--stock',
    };
    return map[type] ?? '';
  }

  onDelete(): void {
    const notif = this.notification();
    if (!notif) return;
    this.deleted.emit(notif.id);
    this.closed.emit();
  }
}