import { Injectable, inject } from '@angular/core';
import { catchError, Observable, of, throwError } from 'rxjs';

import { PharmacyDocumentType } from '../models/pharmacy-validation.model';
import { PharmacyValidationRepository } from '../repositories/pharmacy-validation.repository';
import { Pharmacy } from '../models/pharmacy.model';

@Injectable({ providedIn: 'root' })
export class PharmacyValidationService {
  private readonly repository = inject(PharmacyValidationRepository);

  // Cette méthode récupère la liste des pharmacies à afficher dans l'écran admin.
  getPharmacies(): Observable<ReadonlyArray<Pharmacy>> {
    return this.repository.getPharmacies().pipe(catchError(() => of([])));
  }

  // Cette méthode valide une pharmacie via le backend et renvoie la pharmacie mise à jour.
  approvePharmacy(id: string): Observable<Pharmacy> {
    return this.repository.approvePharmacy(id).pipe(
      catchError(() => throwError(() => new Error('APPROVE_PHARMACY_FAILED')))
    );
  }

  // Cette méthode garde le rejet en mode temporaire tant que le backend de refus n'est pas branché.
  rejectPharmacy(pharmacies: ReadonlyArray<Pharmacy>, id: string): Observable<ReadonlyArray<Pharmacy>> {
    return this.repository.rejectPharmacy(pharmacies, id).pipe(catchError(() => of(pharmacies)));
  }

  // Cette méthode récupère un document justificatif protégé depuis le backend.
  getDocumentBlob(id: string, docType: PharmacyDocumentType): Observable<Blob> {
    return this.repository.getDocumentBlob(id, docType);
  }
}
