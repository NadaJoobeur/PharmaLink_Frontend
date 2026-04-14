import { Injectable, inject } from '@angular/core';
import { catchError, Observable, of, throwError } from 'rxjs';

import { AdminPharmacyRejectRequest } from '../models/admin-pharmacy-reject-request.model';
import { PharmacyDocumentType } from '../models/pharmacy-validation.model';
import { PharmacyValidationRepository } from '../repositories/pharmacy-validation.repository';
import { Pharmacy } from '../models/pharmacy.model';

@Injectable({ providedIn: 'root' })
export class PharmacyValidationService {
  private readonly repository = inject(PharmacyValidationRepository);

  // Cette mÃ©thode rÃ©cupÃ¨re la liste des pharmacies Ã  afficher dans l'Ã©cran admin.
  getPharmacies(): Observable<ReadonlyArray<Pharmacy>> {
    return this.repository.getPharmacies().pipe(catchError(() => of([])));
  }

  // Cette mÃ©thode valide une pharmacie via le backend et renvoie la pharmacie mise Ã  jour.
  approvePharmacy(id: string): Observable<Pharmacy> {
    return this.repository.approvePharmacy(id).pipe(
      catchError(() => throwError(() => new Error('APPROVE_PHARMACY_FAILED')))
    );
  }

  // Cette mÃ©thode refuse une pharmacie via le backend en envoyant le motif saisi.
  rejectPharmacy(id: string, request: AdminPharmacyRejectRequest): Observable<Pharmacy> {
    return this.repository.rejectPharmacy(id, request).pipe(
      catchError(() => throwError(() => new Error('REJECT_PHARMACY_FAILED')))
    );
  }

  // Cette mÃ©thode rÃ©cupÃ¨re un document justificatif protÃ©gÃ© depuis le backend.
  getDocumentBlob(id: string, docType: PharmacyDocumentType): Observable<Blob> {
    return this.repository.getDocumentBlob(id, docType);
  }
}
