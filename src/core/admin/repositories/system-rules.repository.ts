import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import { SYSTEM_RULES } from '../data/admin-mock.data';
import { SystemRule } from '../models/system-rule.model';

@Injectable({ providedIn: 'root' })
export class SystemRulesRepository {
  getRules(): Observable<ReadonlyArray<SystemRule>> {
    return of(SYSTEM_RULES);
  }

  saveRules(rules: ReadonlyArray<SystemRule>): Observable<ReadonlyArray<SystemRule>> {
    return of(rules.map((rule) => ({ ...rule })));
  }
}
