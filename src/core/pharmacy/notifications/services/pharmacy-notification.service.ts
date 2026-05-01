import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Notification } from '../models/pharmacy-notification.model';
import { PharmacyNotificationRepository } from '../repositories/pharmacy-notification.repository';
import { versNotification } from '../models/pharmacy-notification.model';

@Injectable({ providedIn: 'root' })
export class PharmacyNotificationService {
  private readonly repository = inject(PharmacyNotificationRepository);

  getAll(): Observable<Notification[]> {
    return this.repository.getAll().pipe(
      map((list) => list.map(versNotification))
    );
  }

  markAsRead(id: string): Observable<Notification> {
    return this.repository.markAsRead(id).pipe(map(versNotification));
  }

  markAsUnread(id: string): Observable<Notification> {
    return this.repository.markAsUnread(id).pipe(map(versNotification));
  }

  markAllRead(): Observable<void> {
    return this.repository.markAllRead();
  }

  delete(id: string): Observable<void> {
    return this.repository.delete(id);
  }
}


