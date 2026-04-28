import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ReclamationApiResponse, ReclamationDetail } from '../models/reclamation-detail.model';

// Fetches a single reclamation by ID — used by the notification detail modal.
@Injectable({ providedIn: 'root' })
export class ReclamationDetailService {

  private readonly http    = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/reclamations`;

  // Utilise GET /api/reclamations (liste) et filtre par ID côté client.
  // Fonctionne sans endpoint /api/reclamations/{id} — aucun redémarrage backend requis.
  getById(id: string): Observable<ReclamationDetail> {
    return this.http
      .get<ReclamationApiResponse[]>(this.baseUrl)
      .pipe(
        map(list => {
          const found = list.find(r => String(r.id) === id);
          if (!found) throw new Error('Réclamation introuvable.');
          return this.toDetail(found);
        }),
        catchError((error: HttpErrorResponse) =>
          throwError(() => new Error(this.toErrorMessage(error)))
        )
      );
  }

  private toDetail(r: ReclamationApiResponse): ReclamationDetail {
    return {
      id:              String(r.id),
      claimType:       r.claimType,
      customClaimType: r.customClaimType ?? null,
      message:         r.message,
      status:          r.status,
      response:        r.response        ?? null,
      respondedAt:     r.respondedAt     ?? null,
      createdAt:       r.createdAt,
    };
  }

  private toErrorMessage(error: HttpErrorResponse): string {
    if (error.status === 0) return 'Impossible de joindre le serveur.';
    const body = error.error as { message?: string } | string | null;
    if (typeof body === 'string' && body.trim()) return body.trim();
    if (body && typeof body === 'object' && body.message?.trim()) return body.message.trim();
    return 'Impossible de charger la réclamation.';
  }
}
