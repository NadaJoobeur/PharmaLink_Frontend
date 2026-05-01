import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';

import {
  AdminReclamation,
  AdminReclamationSubmissionPayload
} from '../../admin/models/reclamation-management.model';
import { PatientRepository } from '../repositories/patient.repository';

@Injectable({ providedIn: 'root' })
export class PatientReclamationService {
  private readonly repository = inject(PatientRepository);

  getReclamations(): Observable<ReadonlyArray<AdminReclamation>> {
    return this.repository.getReclamations().pipe(catchError(() => of([])));
  }

  submitReclamation(payload: AdminReclamationSubmissionPayload): Observable<AdminReclamation | null> {
    return this.repository.submitReclamation(payload).pipe(catchError(() => of(null)));
  }

  deleteReclamation(reclamationId: string): Observable<boolean> {
    return this.repository.deleteReclamation(reclamationId).pipe(
      map(() => true),
      catchError(() => of(false))
    );
  }
}
