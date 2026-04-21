import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { DEFAULT_SYSTEM_RULES } from '../constants/system-rules.constants';
import { SystemRule } from '../models/system-rule.model';

// Parle directement avec l API admin des regles systeme.
@Injectable({ providedIn: 'root' })
export class SystemRulesRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/admin/system-rules`;

  private currentRulesId: number | null = null;

  // Charge la configuration systeme courante depuis le backend.
  getRules(): Observable<ReadonlyArray<SystemRule>> {
    return this.http.get<SystemRulesApiResponse>(this.baseUrl).pipe(
      tap((response) => {
        this.currentRulesId = response.id;
      }),
      map((response) => this.toRules(response))
    );
  }

  // Cree ou met a jour les regles systeme selon leur existence.
  saveRules(rules: ReadonlyArray<SystemRule>): Observable<ReadonlyArray<SystemRule>> {
    const payload = this.toPayload(rules);

    const request$ = this.currentRulesId === null
      ? this.http.post<SystemRulesApiResponse>(this.baseUrl, payload)
      : this.http.put<SystemRulesApiResponse>(`${this.baseUrl}/${this.currentRulesId}`, payload);

    return request$.pipe(
      tap((response) => {
        this.currentRulesId = response.id;
      }),
      map((response) => this.toRules(response))
    );
  }

  // Convertit la reponse backend vers les regles attendues par la page.
  private toRules(response: SystemRulesApiResponse): ReadonlyArray<SystemRule> {
    return DEFAULT_SYSTEM_RULES.map((rule) => {
      if (rule.id === 'r1') {
        return { ...rule, value: response.maxRayonKm };
      }

      if (rule.id === 'r2') {
        return { ...rule, value: response.minRayonKm };
      }

      return { ...rule, value: response.limiteResultatsPharmacies };
    });
  }

  // Convertit les regles de la page vers le payload backend.
  private toPayload(rules: ReadonlyArray<SystemRule>): SystemRulesApiRequest {
    const byId = new Map(rules.map((rule) => [rule.id, rule.value]));

    return {
      minRayonKm: byId.get('r2') ?? 1,
      maxRayonKm: byId.get('r1') ?? 50,
      limiteResultatsPharmacies: byId.get('r3') ?? 20
    };
  }
}

// Decrit la reponse JSON des regles systeme.
interface SystemRulesApiResponse {
  readonly id: number;
  readonly minRayonKm: number;
  readonly maxRayonKm: number;
  readonly limiteResultatsPharmacies: number;
}

// Decrit le payload JSON envoye pour les regles systeme.
interface SystemRulesApiRequest {
  readonly minRayonKm: number;
  readonly maxRayonKm: number;
  readonly limiteResultatsPharmacies: number;
}
