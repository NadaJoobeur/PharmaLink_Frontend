import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { PatientSystemRules } from '../models/patient-system-rules.model';

interface PatientSystemRulesApiResponse {
  readonly id: number;
  readonly minRayonKm: number;
  readonly maxRayonKm: number;
  readonly limiteResultatsPharmacies: number;
}

// Charge les regles systeme visibles par le patient.
@Injectable({ providedIn: 'root' })
export class PatientSystemRulesRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/patient/system-rules`;

  getRules(): Observable<PatientSystemRules> {
    return this.http.get<PatientSystemRulesApiResponse>(this.baseUrl).pipe(
      map((response) => ({
        minRayonKm: response.minRayonKm,
        maxRayonKm: response.maxRayonKm,
        limiteResultatsPharmacies: response.limiteResultatsPharmacies
      }))
    );
  }
}
