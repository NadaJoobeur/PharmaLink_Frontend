import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of } from 'rxjs';

import { ReclamationManagementRepository } from '../repositories/reclamation-management.repository';
import {
  AdminReclamation,
  AdminReclamationResponsePayload,
  AdminReclamationSubmissionPayload
} from '../models/reclamation-management.model';

@Injectable({ providedIn: 'root' })
export class ReclamationManagementService {
  private readonly repository = inject(ReclamationManagementRepository);

  getReclamations(): Observable<ReadonlyArray<AdminReclamation>> {
    return this.repository.getAll().pipe(catchError(() => of([])));
  }

  submitReclamation(payload: AdminReclamationSubmissionPayload): Observable<AdminReclamation | null> {
    return this.repository.create(payload).pipe(catchError(() => of(null)));
  }

  submitResponse(id: string, payload: AdminReclamationResponsePayload): Observable<AdminReclamation | null> {
    return this.repository.submitResponse(id, payload).pipe(catchError(() => of(null)));
  }
}
