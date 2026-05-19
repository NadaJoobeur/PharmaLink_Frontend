import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { decodeEscapedUnicode } from '../../utils/text-encoding.util';
import { StatutReservation } from '../../pharmacy/reservations/models/pharmacy-reservation.model';
import {
  AdminReservation,
  AdminReservationApiReponse,
  AdminLigneMedicamentApiReponse,
} from '../models/admin-reservation.model';

@Injectable({ providedIn: 'root' })
// Acces HTTP aux reservations pour la vue admin — branche sur /api/reservations.
export class ReservationManagementRepository {

  private readonly http    = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/reservations`;

  // Charge toutes les reservations du systeme (scope admin cote backend).
  getAll(): Observable<ReadonlyArray<AdminReservation>> {
    return this.http
      .get<AdminReservationApiReponse[]>(this.baseUrl)
      .pipe(
        map(reponses => reponses.map(r => this.versAdminReservation(r))),
        catchError((e: HttpErrorResponse) => throwError(() => new Error(this.versErreur(e))))
      );
  }

  // Charge une réservation par son identifiant.
  getById(id: string): Observable<AdminReservation> {
    return this.http
      .get<AdminReservationApiReponse>(`${this.baseUrl}/${id}`)
      .pipe(
        map(r => this.versAdminReservation(r)),
        catchError((e: HttpErrorResponse) => throwError(() => new Error(this.versErreur(e))))
      );
  }

  // Met a jour le statut d'une réservation — meme endpoint que le pharmacien.
  updateStatus(id: string, statut: StatutReservation, motifRefus?: string): Observable<AdminReservation> {
    return this.http
      .patch<AdminReservationApiReponse>(`${this.baseUrl}/${id}/status`, {
        status: statut,
        ...(motifRefus ? { refusalReason: motifRefus } : {}),
      })
      .pipe(
        map(r => this.versAdminReservation(r)),
        catchError((e: HttpErrorResponse) => throwError(() => new Error(this.versErreur(e))))
      );
  }

  // Convertit la reponse API brute en modele UI AdminReservation.
  private versAdminReservation(api: AdminReservationApiReponse): AdminReservation {
    return {
      id:               String(api.reservationId),
      pharmacyId:       String(api.pharmacyId),
      pharmacyName:     decodeEscapedUnicode(api.pharmacyName),
      pharmacyCity:     api.pharmacyCity ? decodeEscapedUnicode(api.pharmacyCity) : null,
      nomPatient:       decodeEscapedUnicode(api.patientName),
      telephonePatient: api.patientPhone ? decodeEscapedUnicode(api.patientPhone) : null,
      emailPatient:     api.patientEmail ? decodeEscapedUnicode(api.patientEmail) : null,
      medicaments:      api.medications.map(m => this.versMedicament(m)),
      statut:           api.status as StatutReservation,
      hasOrdonnance:    api.hasOrdonnance,
      ordonnanceUrl:    api.ordonnanceImageUrl ?? null,
      createdAt:        api.createdAt,
      updatedAt:        api.updatedAt,
      confirmedAt:      api.confirmedAt      ?? null,
      expiresAt:        api.expiresAt        ?? null,
      motifRefus:       api.refusalReason ? decodeEscapedUnicode(api.refusalReason) : null,
    };
  }

  // Convertit une ligne medicament backend en modele UI.
  private versMedicament(api: AdminLigneMedicamentApiReponse) {
    return {
      medicamentId: String(api.medicationId),
      nom:          decodeEscapedUnicode(api.medicationName),
      dci:          api.dci ? decodeEscapedUnicode(api.dci) : null,
      laboratoire:  api.laboratoire ? decodeEscapedUnicode(api.laboratoire) : null,
      dosage:       api.dosage ? decodeEscapedUnicode(api.dosage) : null,
      quantite:     api.quantity,
    };
  }

  // Convertit une erreur HTTP en message lisible.
  private versErreur(e: HttpErrorResponse): string {
    if (e.status === 0) return 'Impossible de joindre le serveur.';
    const corps = e.error as { message?: string } | string | null;
    if (typeof corps === 'string' && corps.trim()) return corps.trim();
    if (corps && typeof corps === 'object' && corps.message?.trim()) return corps.message.trim();
    return 'Une erreur est survenue.';
  }
}
