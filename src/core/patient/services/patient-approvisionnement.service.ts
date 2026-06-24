import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  CreerDemandeApprovisionnementPayload,
  DemandeApprovisionnement
} from '../models/demande-approvisionnement.model';

@Injectable({ providedIn: 'root' })
export class PatientApprovisionnementService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  creerDemande(
    payload: CreerDemandeApprovisionnementPayload
  ): Observable<DemandeApprovisionnement | null> {
    return this.http
      .post<DemandeApprovisionnement>(
        `${this.baseUrl}/api/approvisionnements`,
        payload
      )
      .pipe(catchError(() => of(null)));
  }

  getMesDemandes(): Observable<ReadonlyArray<DemandeApprovisionnement>> {
    return this.http
      .get<ReadonlyArray<DemandeApprovisionnement>>(
        `${this.baseUrl}/api/approvisionnements`
      )
      .pipe(catchError(() => of([])));
  }

  getOrdonnanceBlob(
    ordonnanceId: number | string | null | undefined
  ): Observable<Blob | null> {
    if (ordonnanceId == null || String(ordonnanceId).trim().length === 0) {
      return of(null);
    }

    return this.http
      .get(`${this.baseUrl}/api/patient/ordonnances/${ordonnanceId}/image`, {
        responseType: 'blob'
      })
      .pipe(catchError(() => of(null)));
  }

  annulerDemande(id: number): Observable<boolean> {
    return this.http
      .delete(`${this.baseUrl}/api/approvisionnements/${id}`)
      .pipe(
        map(() => true),
        catchError(() => of(false))
      );
  }
}
