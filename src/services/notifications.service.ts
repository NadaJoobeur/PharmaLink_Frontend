import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Notification } from '../models/notification.model';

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

  // TODO: swap inject(HttpClient) lors de l'intégration back
  private readonly items: Notification[] = structuredClone(MOCK_NOTIFICATIONS);

  getAll(): Observable<Notification[]> {
    return of(structuredClone(this.items)).pipe(delay(300));
    // BACKEND: return this.http.get<Notification[]>('/api/notifications');
  }

  markAsRead(id: string): Observable<Notification[]> {
    this.items.forEach(n => { if (n.id === id) (n as any).isRead = true; });
    return of(structuredClone(this.items)).pipe(delay(150));
    // BACKEND: return this.http.patch<Notification[]>(`/api/notifications/${id}/read`, {});
  }

  markAllRead(): Observable<Notification[]> {
    this.items.forEach(n => (n as any).isRead = true);
    return of(structuredClone(this.items)).pipe(delay(200));
    // BACKEND: return this.http.patch<Notification[]>('/api/notifications/read-all', {});
  }

  delete(id: string): Observable<Notification[]> {
    const index = this.items.findIndex(n => n.id === id);
    if (index !== -1) this.items.splice(index, 1);
    return of(structuredClone(this.items)).pipe(delay(200));
    // BACKEND: return this.http.delete<Notification[]>(`/api/notifications/${id}`);
  }
}
