import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import { PHARMACY_DATA } from '../data/admin-mock.data';
import { Pharmacy, PharmacyStatus } from '../models/pharmacy.model';

@Injectable({ providedIn: 'root' })
export class PharmacyValidationRepository {
  getPharmacies(): Observable<ReadonlyArray<Pharmacy>> {
    return of(PHARMACY_DATA);
  }

  approvePharmacy(pharmacies: ReadonlyArray<Pharmacy>, id: string): Observable<ReadonlyArray<Pharmacy>> {
    return of(pharmacies.map((pharmacy) => this.updateStatus(pharmacy, id, 'approved')));
  }

  rejectPharmacy(pharmacies: ReadonlyArray<Pharmacy>, id: string): Observable<ReadonlyArray<Pharmacy>> {
    return of(pharmacies.map((pharmacy) => this.updateStatus(pharmacy, id, 'rejected')));
  }

  private updateStatus(pharmacy: Pharmacy, id: string, status: PharmacyStatus): Pharmacy {
    return pharmacy.id === id ? { ...pharmacy, status } : pharmacy;
  }
}
