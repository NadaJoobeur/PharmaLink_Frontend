import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';

import {
  AdminMedication,
  AdminMedicationPayload,
  AdminMedicationPharmacyOption
} from '../models/medication-management.model';
import { MedicationManagementRepository } from '../repositories/medication-management.repository';

@Injectable({ providedIn: 'root' })
export class MedicationManagementService {
  private readonly repository = inject(MedicationManagementRepository);

  getMedications(): Observable<ReadonlyArray<AdminMedication>> {
    return this.repository.getAll().pipe(catchError(() => of([])));
  }

  getPharmacies(): Observable<ReadonlyArray<AdminMedicationPharmacyOption>> {
    return this.repository.getPharmacies().pipe(catchError(() => of([])));
  }

  createMedication(payload: AdminMedicationPayload): Observable<AdminMedication | null> {
    return this.repository.create(payload).pipe(catchError(() => of(null)));
  }

  updateMedication(id: string, payload: AdminMedicationPayload): Observable<AdminMedication | null> {
    return this.repository.update(id, payload).pipe(catchError(() => of(null)));
  }

  deleteMedication(id: string): Observable<boolean> {
    return this.repository.delete(id).pipe(
      map(() => true),
      catchError(() => of(false))
    );
  }
}
