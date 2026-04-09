import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, map } from 'rxjs';

import { AdminPharmacyResponse } from '../models/admin-pharmacy-response.model';
import { Pharmacy, PharmacyStatus } from '../models/pharmacy.model';
import { PharmacyDocumentType } from '../models/pharmacy-validation.model';

@Injectable({ providedIn: 'root' })
export class PharmacyValidationRepository {
  private readonly baseUrl = 'http://localhost:8080/api/admin/pharmacies';

  constructor(private readonly http: HttpClient) {}


  getPharmacies(): Observable<ReadonlyArray<Pharmacy>> {
    return this.http.get<ReadonlyArray<AdminPharmacyResponse>>(this.baseUrl).pipe(
      map((pharmacies) => pharmacies.map((pharmacy) => this.mapToViewModel(pharmacy)))
    );
  }

  approvePharmacy(pharmacies: ReadonlyArray<Pharmacy>, id: string): Observable<ReadonlyArray<Pharmacy>> {
    return of(pharmacies.map((pharmacy) => this.updateStatus(pharmacy, id, 'VALIDEE')));
  }

  rejectPharmacy(pharmacies: ReadonlyArray<Pharmacy>, id: string): Observable<ReadonlyArray<Pharmacy>> {
    return of(pharmacies.map((pharmacy) => this.updateStatus(pharmacy, id, 'REFUSEE')));
  }

  private updateStatus(pharmacy: Pharmacy, id: string, status: PharmacyStatus): Pharmacy {
    return pharmacy.id === id ? { ...pharmacy, status } : pharmacy;
  }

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

  private mapStatus(status: AdminPharmacyResponse['statut']): PharmacyStatus {
    if (status === 'EN_ATTENTE' || status === 'VALIDEE' || status === 'REFUSEE') {
      return status;
    }

    return 'REFUSEE';
  }
  getDocumentBlob(id: string, docType: PharmacyDocumentType): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/${id}/documents/${docType}`, {
      responseType: 'blob'
    });
  }
}
