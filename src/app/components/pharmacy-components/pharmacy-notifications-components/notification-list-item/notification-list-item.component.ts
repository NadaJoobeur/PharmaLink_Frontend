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
  // Notification à afficher dans la ligne.
  readonly notification = input.required<Notification>();
  // Événement émis quand l'utilisateur clique sur la ligne pour ouvrir le détail.
  readonly open = output<Notification>();
  // Événement émis quand la suppression est confirmée, transmet l'id.
  readonly delete = output<string>();

  // Contrôle la visibilité du dialogue de confirmation de suppression.
  readonly showDeleteConfirm = signal(false);
  // Utilitaire de formatage de la date relative.
  readonly timeAgo = timeAgo;

  // Retourne la classe CSS de couleur selon le type de notification.
  getTypeClass(type: NotificationType): string {
    const map: Record<NotificationType, string> = {
      reservation: 'notif-item--reservation',
      stock:       'notif-item--stock',
      reclamation: 'notif-item--reclamation',
    };
    return map[type] ?? 'notif-item--default';
  }

  // Retourne le libellé du badge type affiché dans la ligne.
  getTypeLabel(type: NotificationType): string {
    const map: Record<NotificationType, string> = {
      reservation: 'Réservation',
      stock:       'Stock',
      reclamation: 'Réclamation',
    };
    return map[type] ?? type;
  }

  // Ouvre le détail sauf si le dialogue de suppression est actif.
  onOpen(): void {
    if (this.showDeleteConfirm()) return;
    this.open.emit(this.notification());
  }

  // Affiche le dialogue de confirmation sans propager le clic vers la ligne.
  onDeleteClick(event: MouseEvent): void {
    event.stopPropagation();
    this.showDeleteConfirm.set(true);
  }

  // Annule la suppression et ferme le dialogue.
  cancelDelete(): void {
    this.showDeleteConfirm.set(false);
  }

  // Confirme la suppression et émet l'id vers la page parente.
  confirmDelete(): void {
    this.showDeleteConfirm.set(false);
    this.delete.emit(this.notification().id);
  }
}