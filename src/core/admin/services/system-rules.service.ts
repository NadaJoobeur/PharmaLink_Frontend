import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { catchError, Observable, of, throwError } from 'rxjs';

import { SystemRule } from '../models/system-rule.model';
import { SystemRulesRepository } from '../repositories/system-rules.repository';

// Orchestre les appels backend de lecture et de sauvegarde des regles systeme.
@Injectable({ providedIn: 'root' })
export class SystemRulesService {
  private readonly repository = inject(SystemRulesRepository);

  // Retourne les regles existantes ou une liste vide si rien n est encore configure.
  getRules(): Observable<ReadonlyArray<SystemRule>> {
    return this.repository.getRules().pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 404) {
          return of([]);
        }

        return throwError(() => error);
      })
    );
  }

  // Persiste les regles systeme sans masquer les erreurs backend.
  saveRules(rules: ReadonlyArray<SystemRule>): Observable<ReadonlyArray<SystemRule>> {
    return this.repository.saveRules(rules);
  }
}
