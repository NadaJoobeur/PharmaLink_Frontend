import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';

import { environment } from '../../../../environments/environment';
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

  private readonly http    = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/reservations`;

  // Charge toutes les réservations visibles pour la pharmacie connectée.
  getAll(): Observable<Reservation[]> {
    return this.http
      .get<ReservationApiReponse[]>(this.baseUrl)
      .pipe(
        map(reponses => reponses.map(r => this.versReservation(r))),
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
        map(r => this.versReservation(r)),
        catchError((erreur: HttpErrorResponse) =>
          throwError(() => new Error(
            this.versMessageErreur(erreur, 'Réservation introuvable.')
          ))
        )
      );
  }
  
  // Supprime une reservation accessible pour la pharmacie connectee.
  delete(id: string): Observable<void> {
    return this.http
      .delete<void>(`${this.baseUrl}/${id}`)
      .pipe(
        catchError((erreur: HttpErrorResponse) =>
          throwError(() => new Error(
            this.versMessageErreur(erreur, 'Impossible de supprimer la reservation.')
          ))
        )
      );
  }

  // Met à jour le statut d'une réservation — PATCH /api/reservations/{id}/status.
  mettreAJourStatut(id: string, payload: MettreAJourStatutPayload): Observable<Reservation> {
    return this.http
      .patch<ReservationApiReponse>(`${this.baseUrl}/${id}/status`, payload)
      .pipe(
        map(r => this.versReservation(r)),
        catchError((erreur: HttpErrorResponse) =>
          throwError(() => new Error(
            this.versMessageErreur(erreur, 'Impossible de mettre à jour le statut.')
          ))
        )
      );
  }

  // ── Mapping backend → modèle UI ──────────────────────────────────────────────

  // Convertit la réponse brute du backend en objet Reservation consommable par les composants.
  private versReservation(api: ReservationApiReponse): Reservation {
    return {
      id:               String(api.reservationId),    // Long backend → string front
      nomPatient:       api.patientName,
      telephonePatient: api.patientPhone   ?? null,
      emailPatient:     api.patientEmail   ?? null,
      medicaments:      api.medications.map(m => this.versMedicament(m)),
      statut:           api.status as StatutReservation, // valeurs alignées — cast sûr
      hasOrdonnance:    api.hasOrdonnance,
      ordonnanceUrl:    api.ordonnanceImageUrl ?? null,
      createdAt:        api.createdAt,
      updatedAt:        api.updatedAt,
      confirmedAt:      api.confirmedAt    ?? null,
      expiresAt:        api.expiresAt      ?? null,
      motifRefus:       api.refusalReason  ?? null,
    };
  }

  // Convertit une ligne médicament backend en modèle UI.
  private versMedicament(api: ReservationMedicamentApiReponse): MedicamentReservation {
    return {
      medicamentId: String(api.medicationId),  // Long backend → string front
      nom:          api.medicationName,         // renommage medicationName → nom
      dci:          api.dci         ?? null,
      laboratoire:  api.laboratoire ?? null,
      dosage:       api.dosage      ?? null,
      quantite:     api.quantity,
    };
  }

  // Convertit une erreur HTTP en message lisible pour l'interface.
  private versMessageErreur(erreur: HttpErrorResponse, fallback: string): string {
    if (erreur.status === 0) return 'Impossible de joindre le serveur.';

    const corps = erreur.error as { message?: string } | string | null;

    if (typeof corps === 'string' && corps.trim().length > 0) return corps.trim();
    if (corps && typeof corps === 'object' && corps.message?.trim().length) {
      return corps.message.trim();
    }

    return fallback;
  }
}