import { Injectable, computed, inject, signal } from '@angular/core';
import { Notification, NotificationFilter } from '../../../../core/pharmacy/notifications/models/pharmacy-notification.model';
import { PharmacyNotificationService } from '../../../../core/pharmacy/notifications/services/pharmacy-notification.service';

@Injectable()
export class NotificationsFacade {

  private readonly notificationService = inject(PharmacyNotificationService);

  // Etat interne de la liste complète chargée depuis le backend.
  private readonly _notifications  = signal<Notification[]>([]);
  // Filtre actif sélectionné par l'utilisateur.
  private readonly _activeFilter   = signal<NotificationFilter>('all');
  // Notification ouverte dans la modal de détail.
  private readonly _selectedNotif  = signal<Notification | null>(null);
  // Contrôle la visibilité de la modal de détail.
  private readonly _showModal      = signal<boolean>(false);
  // Indicateur de chargement initial.
  private readonly _isLoading      = signal<boolean>(false);
  // Message d'erreur en cas d'échec du chargement.
  private readonly _error          = signal<string | null>(null);

  // Signals publics en lecture seule exposés aux composants.
  readonly activeFilter  = this._activeFilter.asReadonly();
  readonly selectedNotif = this._selectedNotif.asReadonly();
  readonly showModal     = this._showModal.asReadonly();
  readonly isLoading     = this._isLoading.asReadonly();
  readonly error         = this._error.asReadonly();

  // Nombre de notifications non lues.
  readonly unreadCount = computed(() =>
    this._notifications().filter(n => !n.isRead).length
  );

  // Liste filtrée selon le filtre actif.
  readonly filtered = computed(() => {
    const filter = this._activeFilter();
    const all    = this._notifications();
    switch (filter) {
      case 'unread':      return all.filter(n => !n.isRead);
      case 'reservation': return all.filter(n => n.type === 'reservation');
      case 'stock':       return all.filter(n => n.type === 'stock');
      case 'reclamation': return all.filter(n => n.type === 'reclamation');
      default:            return all;
    }
  });

  // Vrai si au moins une notification non lue existe.
  readonly hasUnread = computed(() => this.unreadCount() > 0);

  // Charge toutes les notifications depuis le backend.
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

  // Change le filtre actif.
  setFilter(filter: NotificationFilter): void {
    this._activeFilter.set(filter);
  }

  // Ouvre la modal de détail et marque la notification comme lue si nécessaire.
  openDetail(notif: Notification): void {
    this._selectedNotif.set(notif);
    this._showModal.set(true);
    if (!notif.isRead) {
      this.markAsRead(notif.id);
    }
  }

  // Ferme la modal et efface la sélection.
  closeDetail(): void {
    this._showModal.set(false);
    this._selectedNotif.set(null);
  }

  // Marque une notification comme lue : mise à jour locale puis sync serveur.
  markAsRead(id: string): void {
    this._notifications.update(list =>
      list.map(n => n.id === id ? { ...n, isRead: true } : n)
    );
    this.notificationService.markAsRead(id).subscribe({
      next: (updated) => {
        this._notifications.update(list =>
          list.map(n => n.id === id ? updated : n)
        );
      },
    });
  }

  // Marque toutes les notifications comme lues : optimiste local puis appel HTTP.
  markAllRead(): void {
    this._notifications.update(list => list.map(n => ({ ...n, isRead: true })));
    this.notificationService.markAllRead().subscribe();
  }

  // Supprime une notification : retrait local immédiat puis appel HTTP.
  delete(id: string): void {
    if (this._selectedNotif()?.id === id) {
      this.closeDetail();
    }
    this._notifications.update(list => list.filter(n => n.id !== id));
    this.notificationService.delete(id).subscribe();
  }
}
