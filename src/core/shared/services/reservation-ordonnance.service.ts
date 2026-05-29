import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ReservationOrdonnanceService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/reservations`;

  getOrdonnanceBlob(reservationId: string): Observable<Blob> {
    return this.http
      .get(`${this.baseUrl}/${reservationId}/ordonnance`, {
        responseType: 'blob',
      })
      .pipe(
        catchError((error: HttpErrorResponse) =>
          throwError(() =>
            new Error(
              this.toErrorMessage(
                error,
                "Impossible de charger l'ordonnance."
              )
            )
          )
        )
      );
  }

  private toErrorMessage(
    error: HttpErrorResponse,
    fallbackMessage: string
  ): string {
    if (error.status === 0) {
      return 'Impossible de joindre le serveur.';
    }

    const payload = error.error as
      | { message?: string; error?: string; details?: string }
      | string
      | null;

    if (typeof payload === 'string' && payload.trim().length > 0) {
      return payload.trim();
    }

    if (payload && typeof payload === 'object') {
      if (payload.message?.trim().length) {
        return payload.message.trim();
      }

      if (payload.error?.trim().length) {
        return payload.error.trim();
      }

      if (payload.details?.trim().length) {
        return payload.details.trim();
      }
    }

    return fallbackMessage;
  }
}
