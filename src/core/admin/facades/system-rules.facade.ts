import { Injectable, computed, inject, signal } from '@angular/core';
import { timer } from 'rxjs';

import { DEFAULT_SYSTEM_RULES } from '../constants/system-rules.constants';
import { SystemRule } from '../models/system-rule.model';
import { SystemRulesService } from '../services/system-rules.service';

@Injectable({ providedIn: 'root' })
export class SystemRulesFacade {
  private readonly service = inject(SystemRulesService);

  private readonly rulesState = signal<ReadonlyArray<SystemRule>>([]);
  private readonly loadingState = signal<boolean>(false);
  private readonly errorState = signal<string | null>(null);
  private readonly successState = signal<boolean>(false);

  readonly rules = computed(() => this.rulesState());
  readonly loading = computed(() => this.loadingState());
  readonly error = computed(() => this.errorState());
  readonly success = computed(() => this.successState());

  loadRules(): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    this.service.getRules().subscribe({
      next: (rules) => {
        this.rulesState.set(this.normalizeRules(rules));
        this.loadingState.set(false);
      },
      error: () => {
        this.loadingState.set(false);
        this.errorState.set('Impossible de charger les regles systeme.');
      }
    });
  }

  saveRules(rules: ReadonlyArray<SystemRule>): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    const normalizedRules = this.normalizeRules(rules);

    this.service.saveRules(normalizedRules).subscribe({
      next: (savedRules) => {
        this.rulesState.set(this.normalizeRules(savedRules));
        this.loadingState.set(false);
        this.successState.set(true);
        timer(3000).subscribe(() => this.successState.set(false));
      },
      error: () => {
        this.loadingState.set(false);
        this.errorState.set('Impossible de sauvegarder les regles systeme.');
      }
    });
  }

  private normalizeRules(rules: ReadonlyArray<SystemRule>): ReadonlyArray<SystemRule> {
    const byId = new Map(rules.map((rule) => [rule.id, rule]));

    return DEFAULT_SYSTEM_RULES.map((baseRule) => {
      const incoming = byId.get(baseRule.id);
      if (!incoming) {
        return { ...baseRule };
      }

      return {
        ...baseRule,
        value: Number.isFinite(incoming.value) ? incoming.value : baseRule.value
      };
    });
  }
}
