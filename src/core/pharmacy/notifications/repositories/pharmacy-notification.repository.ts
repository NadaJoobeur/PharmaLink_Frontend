import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { PharmacyNotificationApiResponse } from '../models/pharmacy-notification.model';

@Injectable({ providedIn: 'root' })
export class PharmacyNotificationRepository {

  private readonly http = inject(HttpClient);
  // Base URL absolue vers le backend — évite l'interception par Angular Dev Server.
  private readonly base = `${environment.apiBaseUrl}/api/notifications`;

  // Charge toutes les notifications — le backend scope automatiquement par rôle.
  getAll(): Observable<PharmacyNotificationApiResponse[]> {
    return this.http.get<PharmacyNotificationApiResponse[]>(this.base);
  }

  // Marque une notification comme lue et retourne la version mise à jour.
  markAsRead(id: string): Observable<PharmacyNotificationApiResponse> {
    return this.http.patch<PharmacyNotificationApiResponse>(`${this.base}/${id}/read`, {});
  }

  // Marque toutes les notifications comme lues.
  markAllRead(): Observable<void> {
    return this.http.patch<void>(`${this.base}/read-all`, {});
  }

  // Supprime une notification.
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}