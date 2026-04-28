import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { NotificationFilter } from '../../../../../core/pharmacy/notifications/models/pharmacy-notification.model';

interface FilterTab {
  value: NotificationFilter;
  label: string;
}

@Component({
  selector: 'app-notification-filter-tabs',
  standalone: true,
  templateUrl: './notification-filter-tabs.component.html',
  styleUrl: './notification-filter-tabs.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationFilterTabsComponent {
  // Filtre actuellement actif reçu depuis la page parente.
  readonly activeFilter = input.required<NotificationFilter>();
  // Nombre de notifications non lues pour afficher le compteur.
  readonly unreadCount  = input.required<number>();
  // Événement émis quand l'utilisateur clique sur un onglet.
  readonly filterChange = output<NotificationFilter>();

  // Onglets statiques hors "Non lues" (calculé dynamiquement).
  readonly filters: FilterTab[] = [
    { value: 'all',         label: 'Toutes'       },
    { value: 'reservation', label: 'Réservations' },
    { value: 'stock',       label: 'Stock'        },
    { value: 'reclamation', label: 'Réclamations' },
  ];

  // Onglet "Non lues" avec compteur dynamique.
  get unreadTab(): FilterTab {
    return { value: 'unread', label: `Non lues (${this.unreadCount()})` };
  }

  // Liste complète des onglets dans l'ordre d'affichage.
  get allTabs(): FilterTab[] {
    return [this.filters[0], this.unreadTab, ...this.filters.slice(1)];
  }

  // Émet le filtre sélectionné vers la page parente.
  select(value: NotificationFilter): void {
    this.filterChange.emit(value);
  }
}
