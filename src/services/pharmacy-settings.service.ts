import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';

import {
  PharmacySettings,
  PharmacySettingsPayload,
} from '../models/pharmacy-settings.model';

const MOCK_PHARMACY_SETTINGS: PharmacySettings = {
  id: 'pharmacy-1',
  name: '',
  description: '',
  phone: '',
  email: '',
  buildingNumber: '',
  street: '',
  city: '',
  postalCode: '',
  pays: '',
  openingHours: '',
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
