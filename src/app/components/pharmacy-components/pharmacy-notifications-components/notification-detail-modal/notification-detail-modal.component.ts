import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Notification, NotificationType } from '../../../../../core/pharmacy/notifications/models/pharmacy-notification.model';

@Component({
  selector: 'app-notification-detail-modal',
  standalone: true,
  templateUrl: './notification-detail-modal.component.html',
  styleUrl: './notification-detail-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationDetailModalComponent {
  // Contrôle la visibilité de la modal.
  readonly visible      = input.required<boolean>();
  // Notification affichée dans la modal, null quand aucune n'est sélectionnée.
  readonly notification = input<Notification | null>(null);
  // Événement émis pour fermer la modal.
  readonly closed       = output<void>();
  // Événement émis pour supprimer la notification, transmet l'id.
  readonly deleted      = output<string>();

  // Formate une date ISO en format lisible fr-TN.
  formatDate(iso: string): string {
    return new Intl.DateTimeFormat('fr-TN', {
      day: '2-digit', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    }).format(new Date(iso));
  }

  // Retourne le libellé du type affiché dans le badge de la modal.
  getTypeLabel(type: NotificationType): string {
    const map: Record<NotificationType, string> = {
      reservation: 'Réservation',
      stock:       'Stock',
      reclamation: 'Réclamation',
    };
    return map[type] ?? type;
  }

  // Retourne la classe CSS de couleur de l'avatar selon le type.
  getAvatarClass(type: NotificationType): string {
    const map: Record<NotificationType, string> = {
      reservation: 'notif-modal__avatar--reservation',
      stock:       'notif-modal__avatar--stock',
      reclamation: 'notif-modal__avatar--reclamation',
    };
    return map[type] ?? '';
  }

  // Émet la suppression puis ferme la modal.
  onDelete(): void {
    const notif = this.notification();
    if (!notif) return;
    this.deleted.emit(notif.id);
    this.closed.emit();
  }
}