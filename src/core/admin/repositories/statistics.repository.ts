import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  BiHeaderKpis,
  BiPharmacyFunnel,
  BiReclamationOverview,
  BiReservationFlow,
  BiTerritorialCoverage,
  BiTopMedication,
  BiUserActivity
} from '../models/bi-statistics.model';


@Injectable({ providedIn: 'root' })
export class StatisticsRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/admin/statistics`;

  getTopMedications(limit = 8): Observable<ReadonlyArray<BiTopMedication>> {
    const params = new HttpParams().set('limit', String(limit));

    return this.http
      .get<BiTopMedication[]>(`${this.baseUrl}/top-medications`, { params })
      .pipe(
        catchError((error: HttpErrorResponse) =>
          throwError(() => new Error(this.toErrorMessage(error)))
        )
      );
  }
  getHeaderKpis(): Observable<BiHeaderKpis> {
  return this.http
    .get<BiHeaderKpis>(`${this.baseUrl}/header-kpis`)
    .pipe(
      catchError((error: HttpErrorResponse) =>
        throwError(() => new Error(this.toErrorMessage(error)))
      )
    );
  }

  getUserActivity(): Observable<BiUserActivity> {
    return this.http
      .get<BiUserActivity>(`${this.baseUrl}/user-activity`)
      .pipe(
        catchError((error: HttpErrorResponse) =>
          throwError(() => new Error(this.toErrorMessage(error)))
        )
      );
  }

  getTerritorialCoverage(): Observable<BiTerritorialCoverage> {
    return this.http
      .get<BiTerritorialCoverage>(`${this.baseUrl}/territorial-coverage`)
      .pipe(
        catchError((error: HttpErrorResponse) =>
          throwError(() => new Error(this.toErrorMessage(error)))
        )
      );
  }

  getReclamationOverview(): Observable<BiReclamationOverview> {
    return this.http
      .get<BiReclamationOverview>(`${this.baseUrl}/reclamation-overview`)
      .pipe(
        catchError((error: HttpErrorResponse) =>
          throwError(() => new Error(this.toErrorMessage(error)))
        )
      );
  }

  getReservationFlow(): Observable<BiReservationFlow> {
    return this.http
      .get<BiReservationFlow>(`${this.baseUrl}/reservation-flow`)
      .pipe(
        catchError((error: HttpErrorResponse) =>
          throwError(() => new Error(this.toErrorMessage(error)))
        )
      );
  }

  getPharmacyFunnel(): Observable<BiPharmacyFunnel> {
    return this.http
      .get<BiPharmacyFunnel>(`${this.baseUrl}/pharmacy-funnel`)
      .pipe(
        catchError((error: HttpErrorResponse) =>
          throwError(() => new Error(this.toErrorMessage(error)))
        )
      );
  }

  private toErrorMessage(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return 'Impossible de joindre le serveur des statistiques.';
    }

    const payload = error.error as { message?: string } | string | null;

    if (typeof payload === 'string' && payload.trim()) {
      return payload.trim();
    }

    if (payload && typeof payload === 'object' && payload.message?.trim()) {
      return payload.message.trim();
    }

    return 'Impossible de charger les statistiques.';
  }
}
