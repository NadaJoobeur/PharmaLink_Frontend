import { Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, of, throwError } from 'rxjs';

import { AdminPharmacyRejectRequest } from '../models/admin-pharmacy-reject-request.model';
import { EditablePharmacyStatus, PharmacyDocumentType } from '../models/pharmacy-validation.model';
import { PharmacyValidationRepository } from '../repositories/pharmacy-validation.repository';
import { Pharmacy } from '../models/pharmacy.model';

// Ce fichier orchestre les appels backend de la page admin des pharmacies.
@Injectable({ providedIn: 'root' })
export class PharmacyValidationService {
  private readonly repository = inject(PharmacyValidationRepository);

  // Cette methode recupere la liste des pharmacies a afficher dans l ecran admin.
  getPharmacies(): Observable<ReadonlyArray<Pharmacy>> {
    return this.repository.getPharmacies().pipe(catchError(() => of([])));
  }

  // Cette methode valide une pharmacie via le backend et renvoie la pharmacie mise a jour.
  approvePharmacy(id: string): Observable<Pharmacy> {
    return this.repository.approvePharmacy(id).pipe(
      catchError((error) =>
        throwError(() =>
          this.toReadableError(error, 'Erreur lors de la validation de la pharmacie.')
        )
      )
    );
  }

  // Cette methode refuse une pharmacie via le backend en envoyant le motif saisi.
  rejectPharmacy(id: string, request: AdminPharmacyRejectRequest): Observable<Pharmacy> {
    return this.repository.rejectPharmacy(id, request).pipe(
      catchError(() => throwError(() => new Error('REJECT_PHARMACY_FAILED')))
    );
  }

  // Cette methode met a jour le statut admin d une pharmacie.
  updatePharmacyStatus(id: string, status: EditablePharmacyStatus): Observable<Pharmacy> {
    return this.repository.updatePharmacyStatus(id, status).pipe(
      catchError(() => throwError(() => new Error('UPDATE_PHARMACY_STATUS_FAILED')))
    );
  }

  // Cette methode recupere un document justificatif protege depuis le backend.
  getDocumentBlob(id: string, docType: PharmacyDocumentType): Observable<Blob> {
    return this.repository.getDocumentBlob(id, docType);
  }

  // Cette methode transforme l erreur HTTP en message lisible pour l interface admin.
  private toReadableError(error: unknown, fallback: string): Error {
    if (error instanceof HttpErrorResponse) {
      const apiMessage =
        typeof error.error?.message === 'string' && error.error.message.trim().length > 0
          ? error.error.message.trim()
          : typeof error.error === 'string' && error.error.trim().length > 0
            ? error.error.trim()
            : '';

      return new Error(apiMessage || fallback);
    }

    if (error instanceof Error && error.message.trim().length > 0) {
      return error;
    }

    return new Error(fallback);
  }
}
