import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { AdminPharmacyResponse } from '../models/admin-pharmacy-response.model';
import { AdminPharmacyRejectRequest } from '../models/admin-pharmacy-reject-request.model';
import { Pharmacy, PharmacyStatus } from '../models/pharmacy.model';
import { PharmacyDocumentType } from '../models/pharmacy-validation.model';

@Injectable({ providedIn: 'root' })
export class PharmacyValidationRepository {
  private readonly baseUrl = 'http://localhost:8080/api/admin/pharmacies';

  constructor(private readonly http: HttpClient) {}

  // Cette méthode charge toutes les demandes pharmacie depuis l'API admin.
  getPharmacies(): Observable<ReadonlyArray<Pharmacy>> {
    return this.http.get<ReadonlyArray<AdminPharmacyResponse>>(this.baseUrl).pipe(
      map((pharmacies) => pharmacies.map((pharmacy) => this.mapToViewModel(pharmacy)))
    );
  }

  // Cette méthode appelle l'endpoint backend de validation pour une pharmacie.
  approvePharmacy(id: string): Observable<Pharmacy> {
    return this.http.put<AdminPharmacyResponse>(`${this.baseUrl}/${id}/valider`, {}).pipe(
      map((response) => this.mapToViewModel(response))
    );
  }

  // Cette méthode appelle l'endpoint backend de refus avec le motif saisi par l'admin.
  rejectPharmacy(id: string, request: AdminPharmacyRejectRequest): Observable<Pharmacy> {
    return this.http.put<AdminPharmacyResponse>(`${this.baseUrl}/${id}/refuser`, request).pipe(
      map((response) => this.mapToViewModel(response))
    );
  }

  // Cette méthode télécharge le document demandé sous forme de Blob.
  getDocumentBlob(id: string, docType: PharmacyDocumentType): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/${id}/documents/${docType}`, {
      responseType: 'blob'
    });
  }

  // Cette méthode transforme la réponse backend en modèle utilisé par l'écran admin.
  private mapToViewModel(response: AdminPharmacyResponse): Pharmacy {
    return {
      id: response.id.toString(),
      name: response.nom,
      owner: `${response.ownerNom} ${response.ownerPrenom}`.trim(),
      city: response.ville,
      phone: response.telephone,
      email: response.ownerEmail,
      address: `${response.numeroBatiment} ${response.rue}`.trim(),
      openingHours: response.horaires,
      documentsCount: 2,
      createdAt: response.dateCreation,
      status: this.mapStatus(response.statut)
    };
  }

  // Cette méthode aligne le statut backend sur le statut attendu par le front admin.
  private mapStatus(status: AdminPharmacyResponse['statut']): PharmacyStatus {
    if (status === 'EN_ATTENTE' || status === 'VALIDEE' || status === 'REFUSEE') {
      return status;
    }

    return 'REFUSEE';
  }
}
