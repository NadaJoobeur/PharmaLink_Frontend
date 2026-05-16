import { Injectable, computed, inject, signal } from '@angular/core';
import { timer } from 'rxjs';

import { DEFAULT_SYSTEM_RULES } from '../constants/system-rules.constants';
import { SystemRule } from '../models/system-rule.model';
import { SystemRulesService } from '../services/system-rules.service';

// Orchestre les appels backend de lecture et de sauvegarde des regles systeme.
@Injectable({ providedIn: 'root' })
export class SystemRulesFacade {
  private readonly service = inject(SystemRulesService);

  private readonly rulesState = signal<ReadonlyArray<SystemRule>>([]);
  private readonly loadingState = signal<boolean>(false);
  private readonly errorState = signal<string | null>(null);
  private readonly successState = signal<string | null>(null);

  private errorToastVersion = 0;
  private successToastVersion = 0;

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
        this.showErrorToast('Impossible de charger les règles système.');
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
        this.showSuccessToast('Paramètres enregistrés avec succès.');
      },
      error: () => {
        this.loadingState.set(false);
        this.showErrorToast('Impossible de sauvegarder les règles système.');
      }
    });
  }

  // Efface le toast d erreur courant.
  clearError(): void {
    this.errorToastVersion += 1;
    this.errorState.set(null);
  }

  // Efface le toast de succes courant.
  clearSuccess(): void {
    this.successToastVersion += 1;
    this.successState.set(null);
  }

  // Affiche un toast d erreur puis le masque automatiquement.
  private showErrorToast(message: string): void {
    const version = ++this.errorToastVersion;
    this.errorState.set(message);

    timer(3500).subscribe(() => {
      if (this.errorToastVersion === version) {
        this.errorState.set(null);
      }
    });
  }

  // Affiche un toast de succes puis le masque automatiquement.
  private showSuccessToast(message: string): void {
    const version = ++this.successToastVersion;
    this.successState.set(message);

    timer(3500).subscribe(() => {
      if (this.successToastVersion === version) {
        this.successState.set(null);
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
