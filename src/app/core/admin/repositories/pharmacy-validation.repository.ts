import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { AdminPharmacyResponse } from '../models/admin-pharmacy-response.model';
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

  // Cette méthode reste temporairement locale tant que l'endpoint de refus n'est pas encore branché.
  rejectPharmacy(pharmacies: ReadonlyArray<Pharmacy>, id: string): Observable<ReadonlyArray<Pharmacy>> {
    return new Observable((observer) => {
      observer.next(pharmacies.map((pharmacy) => this.updateStatus(pharmacy, id, 'REFUSEE')));
      observer.complete();
    });
  }

  // Cette méthode télécharge le document demandé sous forme de Blob.
  getDocumentBlob(id: string, docType: PharmacyDocumentType): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/${id}/documents/${docType}`, {
      responseType: 'blob'
    });
  }

  // Cette méthode met à jour localement le statut d'une pharmacie dans une liste.
  private updateStatus(pharmacy: Pharmacy, id: string, status: PharmacyStatus): Pharmacy {
    return pharmacy.id === id ? { ...pharmacy, status } : pharmacy;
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
