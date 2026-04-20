import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AdminMessageResponse } from '../../admin/models/admin-message-response.model';

// Porte les actions backend du patient connecte sur son propre compte.
@Injectable({ providedIn: 'root' })
export class PatientAccountService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/patient/location`;

  // Enregistre la position courante du patient connecte.
  updateLocation(latitude: number, longitude: number): Observable<AdminMessageResponse> {
    return this.http.put<AdminMessageResponse>(this.baseUrl, {
      latitude,
      longitude
    });
  }
}
