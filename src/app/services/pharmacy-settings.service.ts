import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';

import {
  PharmacySettings,
  PharmacySettingsPayload,
} from '../models/pharmacy-settings.model';

const MOCK_PHARMACY_SETTINGS: PharmacySettings = {
  id: 'pharmacy-1',
  name: 'Pharmacie Al Amal',
  description:
    'Pharmacie moderne au coeur de Casablanca, offrant un service de qualité avec une large gamme de médicaments et produits de santé.',
  phone: '0522334455',
  email: 'alamal@pharma.com',
  buildingNumber: '45',
  street: 'Bd Mohammed V',
  city: 'Casablanca',
  postalCode: '20000',
  pays: 'Maroc',
  openingHours: '08:00 - 22:00',
};

@Injectable({
  providedIn: 'root',
})
export class PharmacySettingsService {
  private settings: PharmacySettings = MOCK_PHARMACY_SETTINGS;

  getSettings(): Observable<PharmacySettings> {
    return of(this.settings).pipe(delay(300));
  }

  updateSettings(
    payload: PharmacySettingsPayload,
  ): Observable<PharmacySettings> {
    this.settings = {
      ...this.settings,
      ...payload,
    };

    return of(this.settings).pipe(delay(500));
  }
}