// Service gérant les appels API des demandes d'approvisionnement côté personnel pharmacie.
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  DemandeApprovisionnementStaff,
  TraiterDemandePayload
} from '../models/pharmacy-approvisionnement.model';

@Injectable({ providedIn: 'root' })
export class PharmacyApprovisionnementService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/staff/approvisionnements`;

  // Retourne toutes les demandes reçues par la pharmacie du staff connecté.
  getDemandes(): Observable<ReadonlyArray<DemandeApprovisionnementStaff>> {
    return this.http
      .get<ReadonlyArray<DemandeApprovisionnementStaff>>(this.baseUrl)
      .pipe(catchError(() => this.erreur('Impossible de charger les demandes d approvisionnement.')));
  }

  // Applique une transition de statut sur une demande de la pharmacie.
  traiterDemande(
    id: number,
    payload: TraiterDemandePayload
  ): Observable<DemandeApprovisionnementStaff> {
    return this.http
      .patch<DemandeApprovisionnementStaff>(`${this.baseUrl}/${id}`, payload)
      .pipe(catchError(() => this.erreur('Impossible de traiter cette demande.')));
  }

  deleteDemande(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.baseUrl}/${id}`)
      .pipe(catchError(() => this.erreur('Impossible de supprimer cette demande.')));
  }

  getOrdonnanceBlob(id: number): Observable<Blob> {
    return this.http
      .get(`${this.baseUrl}/${id}/ordonnance`, { responseType: 'blob' })
      .pipe(catchError(() => this.erreur('Impossible de recuperer l ordonnance du patient.')));
  }

  private erreur(message: string): Observable<never> {
    return throwError(() => new Error(message));
  }
}
