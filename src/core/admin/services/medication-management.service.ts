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
    return this.repository.getAll();
  }

  getPharmacies(): Observable<ReadonlyArray<AdminMedicationPharmacyOption>> {
    return this.repository.getPharmacies();
  }

  createMedication(payload: AdminMedicationPayload): Observable<AdminMedication> {
    return this.repository.create(payload);
  }

  updateMedication(id: string, payload: AdminMedicationPayload): Observable<AdminMedication> {
    return this.repository.update(id, payload);
  }

  deleteMedication(stockId: string, pharmacyId: string): Observable<void> {
    return this.repository.delete(stockId, pharmacyId);
  }
}
