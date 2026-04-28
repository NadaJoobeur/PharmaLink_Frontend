import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, of, tap } from 'rxjs';
import { Notification } from '../models/notification.model';
import { environment } from '../environments/environment';

interface NotificationApi {
  readonly id: number;
  readonly type: string;
  readonly title: string;
  readonly message: string;
  readonly read: boolean;
  readonly createdAt: string;
}

interface ApiArrayWrapper<T> {
  readonly content?: T[];
  readonly data?: T[];
  readonly items?: T[];
  readonly results?: T[];
}

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id:        'notif-001',
    type:      'reservation',
    title:     'Nouvelle réservation reçue',
    message:   'Sami Ben Ali a réservé Doliprane 1000mg x2',
    details:   'Réservation #res-001 — Patient : Sami Ben Ali — Médicaments : Doliprane 1000mg x2, Amoxicilline 500mg x1. Ordonnance jointe.',
    isRead:    false,
    createdAt: '2026-03-26T09:15:00.000Z',
  },
  {
    id:        'notif-002',
    type:      'stock',
    title:     'Stock faible — Amoxicilline',
    message:   'Il reste 8 unités (seuil : 10)',
    details:   'Le stock d\'Amoxicilline 500mg est en dessous du seuil minimal. Quantité actuelle : 8 unités. Seuil configuré : 10 unités.',
    isRead:    false,
    createdAt: '2026-03-26T08:40:00.000Z',
  },
  {
    id:        'notif-003',
    type:      'reservation',
    title:     'Réservation confirmée',
    message:   'Nour Trabelsi — Oméprazole 20mg',
    details:   'La réservation #res-002 a été confirmée. Le patient dispose de 2h pour récupérer sa commande.',
    isRead:    true,
    createdAt: '2026-03-25T14:30:00.000Z',
  },
  {
    id:        'notif-004',
    type:      'stock',
    title:     'Rupture de stock — Ibuprofène',
    message:   'Ibuprofène 400mg — 0 unité disponible',
    details:   'Le médicament Ibuprofène 400mg est en rupture totale de stock. Pensez à renouveler votre commande auprès du fournisseur.',
    isRead:    true,
    createdAt: '2026-03-25T11:00:00.000Z',
  },
  {
    id:        'notif-005',
    type:      'reservation',
    title:     'Réservation expirée',
    message:   'Youssef Mansouri — Efferalgan 500mg',
    details:   'La réservation #res-003 a expiré. Le patient ne s\'est pas présenté dans le délai de 2h imparti.',
    isRead:    true,
    createdAt: '2026-03-24T20:30:00.000Z',
  },
];

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  private readonly items: Notification[] = structuredClone(MOCK_NOTIFICATIONS);

  getAll(): Observable<Notification[]> {
    return this.http
      .get<NotificationApi[] | ApiArrayWrapper<NotificationApi>>(`${this.baseUrl}/api/notifications`)
      .pipe(
        map((payload) => this.unwrapArray(payload).map((item) => this.toNotification(item))),
        tap((notifications) => {
          this.items.splice(0, this.items.length, ...notifications);
        })
      );
  }

  markAsRead(id: string): Observable<Notification[]> {
    return this.http.patch<NotificationApi>(`${this.baseUrl}/api/notifications/${id}/read`, {}).pipe(
      map((updated) => {
        const normalized = this.toNotification(updated);
        const index = this.items.findIndex((item) => item.id === normalized.id);

        if (index >= 0) {
          this.items[index] = normalized;
        }

        return structuredClone(this.items);
      })
    );
  }

  markAllRead(): Observable<Notification[]> {
    return this.http.patch<NotificationApi[] | ApiArrayWrapper<NotificationApi>>(`${this.baseUrl}/api/notifications/read-all`, {}).pipe(
      map((payload) => this.unwrapArray(payload).map((item) => this.toNotification(item))),
      tap((notifications) => {
        this.items.splice(0, this.items.length, ...notifications);
      })
    );
  }

  delete(id: string): Observable<Notification[]> {
    return this.http.delete<NotificationApi[] | ApiArrayWrapper<NotificationApi>>(`${this.baseUrl}/api/notifications/${id}`).pipe(
      map((payload) => this.unwrapArray(payload).map((item) => this.toNotification(item))),
      tap((notifications) => {
        this.items.splice(0, this.items.length, ...notifications);
      })
    );
  }

  private toNotification(item: NotificationApi): Notification {
    return {
      id: String(item.id),
      type: this.toNotificationType(item.type),
      title: item.title,
      message: item.message,
      details: null,
      isRead: Boolean(item.read),
      createdAt: item.createdAt
    };
  }

  private toNotificationType(type: string): Notification['type'] {
    const normalized = (type ?? '').trim().toUpperCase();

    if (normalized === 'RESERVATION') {
      return 'reservation';
    }

    return 'stock';
  }

  private unwrapArray<T>(payload: T[] | ApiArrayWrapper<T>): T[] {
    if (Array.isArray(payload)) {
      return payload;
    }

    if (Array.isArray(payload.content)) {
      return payload.content;
    }

    if (Array.isArray(payload.data)) {
      return payload.data;
    }

    if (Array.isArray(payload.items)) {
      return payload.items;
    }

    if (Array.isArray(payload.results)) {
      return payload.results;
    }

    return [];
  }
}
