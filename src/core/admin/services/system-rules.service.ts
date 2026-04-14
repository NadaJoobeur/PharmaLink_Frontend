import { Injectable, inject } from '@angular/core';
import { catchError, Observable, of } from 'rxjs';

import { SystemRule } from '../models/system-rule.model';
import { SystemRulesRepository } from '../repositories/system-rules.repository';

@Injectable({ providedIn: 'root' })
export class SystemRulesService {
  private readonly repository = inject(SystemRulesRepository);

  getRules(): Observable<ReadonlyArray<SystemRule>> {
    return this.repository.getRules().pipe(catchError(() => of([])));
  }

  saveRules(rules: ReadonlyArray<SystemRule>): Observable<ReadonlyArray<SystemRule>> {
    return this.repository.saveRules(rules).pipe(catchError(() => of(rules)));
  }
}
