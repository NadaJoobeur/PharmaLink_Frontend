import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { decodeEscapedUnicode } from '../../../utils/text-encoding.util';
import {
  MedicamentReservation,
  MettreAJourStatutPayload,
  Reservation,
  ReservationApiReponse,
  ReservationMedicamentApiReponse,
  StatutReservation,
} from '../models/pharmacy-reservation.model';

@Injectable({ providedIn: 'root' })
export class PharmacyReservationService {

  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/reservations`;

  // Charge toutes les reservations visibles pour la pharmacie connectee.
  getAll(): Observable<Reservation[]> {
    return this.http
      .get<ReservationApiReponse[]>(this.baseUrl)
      .pipe(
        map((reponses) => reponses.map((reponse) => this.versReservation(reponse))),
        catchError((erreur: HttpErrorResponse) =>
          throwError(() => new Error(
            this.versMessageErreur(erreur, 'Impossible de charger les réservations.')
          ))
        )
      );
  }

  // Charge une réservation par son identifiant.
  getById(id: string): Observable<Reservation> {
    return this.http
      .get<ReservationApiReponse>(`${this.baseUrl}/${id}`)
      .pipe(
        map((reponse) => this.versReservation(reponse)),
        catchError((erreur: HttpErrorResponse) =>
          throwError(() => new Error(
            this.versMessageErreur(erreur, 'Réservation introuvable.')
          ))
        )
      );
  }

  // Supprime une réservation accessible pour la pharmacie connectee.
  delete(id: string): Observable<void> {
    return this.http
      .delete<void>(`${this.baseUrl}/${id}`)
      .pipe(
        catchError((erreur: HttpErrorResponse) =>
          throwError(() => new Error(
            this.versMessageErreur(erreur, 'Impossible de supprimer la réservation.')
          ))
        )
      );
  }

  // Met a jour le statut d une réservation.
  mettreAJourStatut(id: string, payload: MettreAJourStatutPayload): Observable<Reservation> {
    return this.http
      .patch<ReservationApiReponse>(`${this.baseUrl}/${id}/status`, payload)
      .pipe(
        map((reponse) => this.versReservation(reponse)),
        catchError((erreur: HttpErrorResponse) =>
          throwError(() => new Error(
            this.versMessageErreur(erreur, 'Impossible de mettre à jour le statut.')
          ))
        )
      );
  }

  // Convertit la reponse backend en modele Reservation pour l interface.
  private versReservation(api: ReservationApiReponse): Reservation {
    return {
      id: String(api.reservationId),
      nomPatient: decodeEscapedUnicode(api.patientName),
      telephonePatient: api.patientPhone ? decodeEscapedUnicode(api.patientPhone) : null,
      emailPatient: api.patientEmail ? decodeEscapedUnicode(api.patientEmail) : null,
      medicaments: api.medications.map((medicament) => this.versMedicament(medicament)),
      statut: api.status as StatutReservation,
      hasOrdonnance: api.hasOrdonnance,
      ordonnanceUrl: api.ordonnanceImageUrl ?? null,
      createdAt: api.createdAt,
      updatedAt: api.updatedAt,
      confirmedAt: api.confirmedAt ?? null,
      expiresAt: api.expiresAt ?? null,
      motifRefus: api.refusalReason ? decodeEscapedUnicode(api.refusalReason) : null,
    };
  }

  // Convertit une ligne medicament backend en modele UI.
  private versMedicament(api: ReservationMedicamentApiReponse): MedicamentReservation {
    return {
      medicamentId: String(api.medicationId),
      nom: decodeEscapedUnicode(api.medicationName),
      dci: api.dci ? decodeEscapedUnicode(api.dci) : null,
      laboratoire: api.laboratoire ? decodeEscapedUnicode(api.laboratoire) : null,
      dosage: api.dosage ? decodeEscapedUnicode(api.dosage) : null,
      quantite: api.quantity,
    };
  }

  // Extrait le message backend le plus utile pour le staff.
  private versMessageErreur(erreur: HttpErrorResponse, fallback: string): string {
    if (erreur.status === 0) {
      return 'Impossible de joindre le serveur.';
    }

    const corps = erreur.error as
      | { message?: string; error?: string; details?: string; errors?: Array<{ message?: string }> }
      | string
      | null;

    if (typeof corps === 'string' && corps.trim().length > 0) {
      return corps.trim();
    }

    if (corps && typeof corps === 'object') {
      if (corps.message?.trim().length) {
        return corps.message.trim();
      }

      if (corps.error?.trim().length) {
        return corps.error.trim();
      }

      if (corps.details?.trim().length) {
        return corps.details.trim();
      }

      const premierErreur = corps.errors?.find((item) => item.message?.trim().length);
      if (premierErreur?.message) {
        return premierErreur.message.trim();
      }
    }

    return fallback;
  }
}
