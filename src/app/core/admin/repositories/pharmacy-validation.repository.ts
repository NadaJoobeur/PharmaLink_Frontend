import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { AdminPharmacyResponse } from '../models/admin-pharmacy-response.model';
import { AdminPharmacyRejectRequest } from '../models/admin-pharmacy-reject-request.model';
import { Pharmacy, PharmacyStatus } from '../models/pharmacy.model';
import { PharmacyDocumentType } from '../models/pharmacy-validation.model';

// Ce fichier parle directement avec l'API admin des pharmacies.
// Il transforme la réponse backend en modèle simple pour l'écran admin.
@Injectable({ providedIn: 'root' })
export class PharmacyValidationRepository {
  private readonly baseUrl = 'http://localhost:8080/api/admin/pharmacies';

  constructor(private readonly http: HttpClient) {}

  // Cette méthode charge toutes les pharmacies depuis l'API admin.
  // Elle mappe la réponse backend vers le modèle utilisé par le front.
  getPharmacies(): Observable<ReadonlyArray<Pharmacy>> {
    return this.http.get<ReadonlyArray<AdminPharmacyResponse>>(this.baseUrl).pipe(
      map((pharmacies) => pharmacies.map((pharmacy) => this.mapToViewModel(pharmacy)))
    );
  }

  // Cette méthode appelle l'endpoint backend d'approbation d'une pharmacie.
  // Elle retourne la pharmacie mise à jour pour rafraîchir l'écran.
  approvePharmacy(id: string): Observable<Pharmacy> {
    return this.http.put<AdminPharmacyResponse>(`${this.baseUrl}/${id}/valider`, {}).pipe(
      map((response) => this.mapToViewModel(response))
    );
  }

  // Cette méthode appelle l'endpoint backend de rejet avec le motif saisi.
  // Elle retourne la pharmacie mise à jour après le rejet.
  rejectPharmacy(id: string, request: AdminPharmacyRejectRequest): Observable<Pharmacy> {
    return this.http.put<AdminPharmacyResponse>(`${this.baseUrl}/${id}/refuser`, request).pipe(
      map((response) => this.mapToViewModel(response))
    );
  }

  // Cette méthode télécharge un document justificatif sous forme de Blob.
  // Elle est utilisée par la visionneuse dans le modal détail.
  getDocumentBlob(id: string, docType: PharmacyDocumentType): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/${id}/documents/${docType}`, {
      responseType: 'blob'
    });
  }

  // Cette méthode transforme la réponse backend en modèle d'affichage admin.
  // Elle conserve uniquement les champs utiles à la liste et au détail.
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
      status: this.mapStatus(response.statut)
    };
  }

  // Cette méthode aligne le statut brut de l'API avec le type attendu par le front.
  // Elle évite qu'un statut inattendu casse le rendu.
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
}
