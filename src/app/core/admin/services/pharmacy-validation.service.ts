import { Injectable, inject } from '@angular/core';
import { catchError, Observable, of } from 'rxjs';
import { PharmacyDocumentType } from '../models/pharmacy-validation.model';
import { PharmacyValidationRepository } from '../repositories/pharmacy-validation.repository';
import { Pharmacy } from '../models/pharmacy.model';

@Injectable({ providedIn: 'root' })
export class PharmacyValidationService {
  private readonly repository = inject(PharmacyValidationRepository);

  getPharmacies(): Observable<ReadonlyArray<Pharmacy>> {
    return this.repository.getPharmacies().pipe(catchError(() => of([])));
  }

  approvePharmacy(pharmacies: ReadonlyArray<Pharmacy>, id: string): Observable<ReadonlyArray<Pharmacy>> {
    return this.repository.approvePharmacy(pharmacies, id).pipe(catchError(() => of(pharmacies)));
  }

  rejectPharmacy(pharmacies: ReadonlyArray<Pharmacy>, id: string): Observable<ReadonlyArray<Pharmacy>> {
    return this.repository.rejectPharmacy(pharmacies, id).pipe(catchError(() => of(pharmacies)));
  }
    getDocumentBlob(id: string, docType: PharmacyDocumentType): Observable<Blob> {
      return this.repository.getDocumentBlob(id, docType);
  }
}


