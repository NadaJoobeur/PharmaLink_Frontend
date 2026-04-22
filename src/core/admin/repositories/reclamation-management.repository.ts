import { Injectable } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';

import { ADMIN_RECLAMATION_DATA } from '../data/admin-operations-mock.data';
import {
  AdminReclamation,
  AdminReclamationResponsePayload,
  AdminReclamationSubmissionPayload,
  toReclamationTypeLabel
} from '../models/reclamation-management.model';

@Injectable({ providedIn: 'root' })
export class ReclamationManagementRepository {
  private reclamations: ReadonlyArray<AdminReclamation> = structuredClone(ADMIN_RECLAMATION_DATA);

  getAll(): Observable<ReadonlyArray<AdminReclamation>> {
    return of(structuredClone(this.reclamations)).pipe(delay(180));
  }

  create(payload: AdminReclamationSubmissionPayload): Observable<AdminReclamation> {
    const createdReclamation: AdminReclamation = {
      id: `rec-${Date.now()}`,
      sourceRole: payload.sourceRole,
      senderName: payload.senderName,
      senderEmail: payload.senderEmail,
      claimType: toReclamationTypeLabel(payload.claimType, payload.customClaimType),
      message: payload.message,
      pharmacyName: payload.pharmacyName ?? '',
      createdAt: new Date().toISOString(),
      status: 'nouvelle',
      response: null,
      respondedAt: null
    };

    this.reclamations = [createdReclamation, ...this.reclamations];

    return of(structuredClone(createdReclamation)).pipe(delay(220));
  }

  submitResponse(id: string, payload: AdminReclamationResponsePayload): Observable<AdminReclamation> {
    const target = this.reclamations.find((item) => item.id === id);

    if (!target) {
      return throwError(() => new Error(`Reclamation introuvable: ${id}`));
    }

    const updatedReclamation: AdminReclamation = {
      ...target,
      status: payload.nextStatus,
      response: payload.response,
      respondedAt: new Date().toISOString()
    };

    this.reclamations = this.reclamations.map((item) => (item.id === id ? updatedReclamation : item));

    return of(structuredClone(updatedReclamation)).pipe(delay(220));
  }
}
