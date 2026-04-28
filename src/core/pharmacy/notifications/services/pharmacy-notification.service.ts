import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Notification } from '../models/pharmacy-notification.model';
import { PharmacyNotificationRepository } from '../repositories/pharmacy-notification.repository';
import { versNotification } from '../models/pharmacy-notification.model';

@Injectable({ providedIn: 'root' })
export class PharmacyNotificationService {

  private readonly repository = inject(PharmacyNotificationRepository);

  // Charge et mappe toutes les notifications.
  getAll(): Observable<Notification[]> {
    return this.repository.getAll().pipe(
      map(list => list.map(versNotification))
    );
  }

  // Marque une notification comme lue et retourne la version mappée.
  markAsRead(id: string): Observable<Notification> {
    return this.repository.markAsRead(id).pipe(map(versNotification));
  }

  // Marque toutes les notifications comme lues.
  markAllRead(): Observable<void> {
    return this.repository.markAllRead();
  }

  // Supprime une notification.
  delete(id: string): Observable<void> {
    return this.repository.delete(id);
  }
}

