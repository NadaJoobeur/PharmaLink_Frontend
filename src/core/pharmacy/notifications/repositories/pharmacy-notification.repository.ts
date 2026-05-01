import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { PharmacyNotificationApiResponse } from '../models/pharmacy-notification.model';

@Injectable({ providedIn: 'root' })
export class PharmacyNotificationRepository {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/notifications`;

  getAll(): Observable<PharmacyNotificationApiResponse[]> {
    return this.http.get<PharmacyNotificationApiResponse[]>(this.base);
  }

  markAsRead(id: string): Observable<PharmacyNotificationApiResponse> {
    return this.http.patch<PharmacyNotificationApiResponse>(`${this.base}/${id}/read`, {});
  }

  markAsUnread(id: string): Observable<PharmacyNotificationApiResponse> {
    return this.http.patch<PharmacyNotificationApiResponse>(`${this.base}/${id}/unread`, {});
  }

  markAllRead(): Observable<void> {
    return this.http.patch<void>(`${this.base}/read-all`, {});
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
