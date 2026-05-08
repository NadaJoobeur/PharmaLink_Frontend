import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { AdminPharmacyResponse } from '../models/admin-pharmacy-response.model';
import { AdminPharmacyRejectRequest } from '../models/admin-pharmacy-reject-request.model';
import { Pharmacy, PharmacyStatus } from '../models/pharmacy.model';
import { EditablePharmacyStatus, PharmacyDocumentType } from '../models/pharmacy-validation.model';
import { environment } from '../../../environments/environment';

// Ce fichier parle directement avec l API admin des pharmacies.
@Injectable({ providedIn: 'root' })
export class PharmacyValidationRepository {
  private readonly baseUrl = `${environment.apiBaseUrl}/api/admin/pharmacies`;
  constructor(private readonly http: HttpClient) {}

  // Cette methode charge toutes les pharmacies depuis l API admin.
  getPharmacies(): Observable<ReadonlyArray<Pharmacy>> {
    return this.http.get<ReadonlyArray<AdminPharmacyResponse>>(this.baseUrl).pipe(
      map((pharmacies) => pharmacies.map((pharmacy) => this.mapToViewModel(pharmacy)))
    );
  }

  // Cette methode appelle l endpoint backend d approbation d une pharmacie.
  approvePharmacy(id: string): Observable<Pharmacy> {
    return this.http.put<AdminPharmacyResponse>(`${this.baseUrl}/${id}/valider`, {}).pipe(
      map((response) => this.mapToViewModel(response))
    );
  }

  // Cette methode appelle l endpoint backend de rejet avec le motif saisi.
  rejectPharmacy(id: string, request: AdminPharmacyRejectRequest): Observable<Pharmacy> {
    return this.http.put<AdminPharmacyResponse>(`${this.baseUrl}/${id}/refuser`, request).pipe(
      map((response) => this.mapToViewModel(response))
    );
  }

  // Cette methode met a jour le statut admin d une pharmacie.
  updatePharmacyStatus(id: string, status: EditablePharmacyStatus): Observable<Pharmacy> {
    return this.http.put<AdminPharmacyResponse>(`${this.baseUrl}/${id}/status`, { statut: status }).pipe(
      map((response) => this.mapToViewModel(response))
    );
  }

  // Cette methode telecharge un document justificatif sous forme de Blob.
  getDocumentBlob(id: string, docType: PharmacyDocumentType): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/${id}/documents/${docType}`, {
      responseType: 'blob'
    });
  }

  // Cette methode transforme la reponse backend en modele d affichage admin.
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
      updatedAt: response.dateMiseAJour,
      activationLinkSentAt: response.dateEnvoiLienActivation,
      invitationExpiree: response.invitationExpiree,
      refusalReason: response.motifRefus,
      status: this.mapStatus(response.statut),
      ownerActivationStatus: response.ownerActivationStatus ?? this.mapOwnerActivationStatus(response.statut)
    };
  }

  // Cette methode aligne le statut brut de l API avec le type attendu par le front.
  private mapStatus(status: AdminPharmacyResponse['statut']): PharmacyStatus {
    if (
      status === 'EN_ATTENTE' ||
      status === 'APPROUVEE' ||
      status === 'ACTIVE' ||
      status === 'REFUSEE' ||
      status === 'SUSPENDUE'
    ) {
      return status;
    }

    return 'EN_ATTENTE';
  }

  // Cette methode deduit l etat d activation du pharmacien si le backend ne l a pas encore fourni.
  private mapOwnerActivationStatus(
    status: AdminPharmacyResponse['statut']
  ): AdminPharmacyResponse['ownerActivationStatus'] {
    switch (status) {
      case 'EN_ATTENTE':
      case 'APPROUVEE':
        return 'EN_ATTENTE_ACTIVATION';
      case 'ACTIVE':
        return 'ACTIF';
      case 'SUSPENDUE':
        return 'SUSPENDU';
      case 'REFUSEE':
      default:
        return null;
    }
  }
}
