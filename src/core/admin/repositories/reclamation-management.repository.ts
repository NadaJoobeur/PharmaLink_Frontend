import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import {
  AdminReclamation,
  AdminReclamationResponsePayload,
  AdminReclamationSubmissionPayload,
  toReclamationTypeLabel
} from '../models/reclamation-management.model';
import { decodeEscapedUnicode } from '../../utils/text-encoding.util';
import { environment } from '../../../environments/environment';

interface ApiArrayWrapper<T> {
  readonly content?: T[];
  readonly data?: T[];
  readonly items?: T[];
  readonly results?: T[];
}

interface ReclamationApi {
  readonly id: number;
  readonly sourceRole: string;
  readonly senderName: string;
  readonly senderEmail: string;
  readonly pharmacyName: string | null;
  readonly claimType: string;
  readonly customClaimType?: string | null;
  readonly message: string;
  readonly status: string;
  readonly response: string | null;
  readonly respondedAt: string | null;
  readonly createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class ReclamationManagementRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  getAll(): Observable<ReadonlyArray<AdminReclamation>> {
    return this.http
      .get<ReclamationApi[] | ApiArrayWrapper<ReclamationApi>>(`${this.baseUrl}/api/admin/reclamations`)
      .pipe(map((response) => this.unwrapArray(response).map((item) => this.toReclamation(item))));
  }

  create(payload: AdminReclamationSubmissionPayload): Observable<AdminReclamation> {
    return this.http
      .post<ReclamationApi>(`${this.baseUrl}/api/reclamations`, payload)
      .pipe(map((item) => this.toReclamation(item)));
  }

  submitResponse(id: string, payload: AdminReclamationResponsePayload): Observable<AdminReclamation> {
    return this.http
      .patch<ReclamationApi>(`${this.baseUrl}/api/admin/reclamations/${id}/response`, payload)
      .pipe(map((item) => this.toReclamation(item)));
  }

  private toReclamation(reclamation: ReclamationApi): AdminReclamation {
    return {
      id: String(reclamation.id),
      sourceRole: this.normalizeReclamationRole(reclamation.sourceRole),
      senderName: decodeEscapedUnicode(reclamation.senderName),
      senderEmail: decodeEscapedUnicode(reclamation.senderEmail),
      claimType: toReclamationTypeLabel(reclamation.claimType, reclamation.customClaimType),
      message: decodeEscapedUnicode(reclamation.message),
      pharmacyName: decodeEscapedUnicode(reclamation.pharmacyName),
      createdAt: reclamation.createdAt,
      status: this.normalizeReclamationStatus(reclamation.status),
      response: decodeEscapedUnicode(reclamation.response),
      respondedAt: reclamation.respondedAt
    };
  }

  private normalizeReclamationRole(sourceRole: string): AdminReclamation['sourceRole'] {
    const normalized = sourceRole.trim().toLowerCase();

    if (normalized.includes('pharmacien')) {
      return 'pharmacien';
    }

    if (normalized.includes('assistant')) {
      return 'assistant';
    }

    return 'patient';
  }

  private normalizeReclamationStatus(status: string): AdminReclamation['status'] {
    const normalized = status.trim().toLowerCase();

    if (normalized.includes('cours')) {
      return 'en_cours';
    }

    if (normalized.includes('traitee')) {
      return 'traitee';
    }

    return 'nouvelle';
  }

  private unwrapArray<T>(payload: T[] | ApiArrayWrapper<T>): T[] {
    if (Array.isArray(payload)) {
      return payload;
    }

    if (Array.isArray(payload.content)) {
      return payload.content;
    }

    if (Array.isArray(payload.data)) {
      return payload.data;
    }

    if (Array.isArray(payload.items)) {
      return payload.items;
    }

    if (Array.isArray(payload.results)) {
      return payload.results;
    }

    return [];
  }
}
