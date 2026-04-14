import { ChangeDetectionStrategy, Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule, MapPin, Save } from 'lucide-angular';

import { DEFAULT_SYSTEM_RULES, SystemRuleKey } from '../../../../core/admin/constants/system-rules.constants';
import { SystemRulesFacade } from '../../../../core/admin/facades/system-rules.facade';
import { SystemRule } from '../../../../core/admin/models/system-rule.model';
import { AdminAlertBannerComponent } from '../../../shared/components/admin/admin-alert-banner/admin-alert-banner.component';
import { AdminConfirmModalComponent } from '../../../shared/components/admin/admin-confirm-modal/admin-confirm-modal.component';
import { AdminPageHeaderComponent } from '../../../shared/components/admin/admin-page-header/admin-page-header.component';
import { SystemRuleRowComponent } from './components/system-rule-row.component';

type RulesForm = Record<SystemRuleKey, FormControl<number>>;

interface SystemRuleDisplayItem {
  readonly key: SystemRuleKey;
  readonly rule: SystemRule;
}

@Component({
  selector: 'app-system-rules-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    LucideAngularModule,
    AdminAlertBannerComponent,
    AdminConfirmModalComponent,
    AdminPageHeaderComponent,
    SystemRuleRowComponent
  ],
  templateUrl: './system-rules-page.component.html',
  styleUrl: './system-rules-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SystemRulesPageComponent implements OnInit {
  readonly mapPinIcon = MapPin;
  readonly saveIcon = Save;

  private readonly facade = inject(SystemRulesFacade);

  readonly rules = this.facade.rules;
  readonly loading = this.facade.loading;
  readonly error = this.facade.error;
  readonly success = this.facade.success;

  readonly showConfirmModal = signal<boolean>(false);

  readonly rulesForm = new FormGroup<RulesForm>({
    r1: new FormControl<number>(50, { nonNullable: true, validators: [Validators.min(0)] }),
    r2: new FormControl<number>(1, { nonNullable: true, validators: [Validators.min(0)] }),
    r3: new FormControl<number>(20, { nonNullable: true, validators: [Validators.min(0)] })
  });

  readonly canSubmit = computed(() => this.rulesForm.valid && !this.loading());
  readonly displayRules = computed<ReadonlyArray<SystemRuleDisplayItem>>(() => {
    const incomingById = new Map(this.rules().map((rule) => [rule.id, rule]));

    return DEFAULT_SYSTEM_RULES.map((baseRule) => {
      const incomingRule = incomingById.get(baseRule.id);
      const key = baseRule.id as SystemRuleKey;

      return {
        key,
        rule: {
          ...baseRule,
          value: Number.isFinite(incomingRule?.value) ? incomingRule!.value : baseRule.value
        }
      };
    });
  });
  readonly displayRulesByKey = computed(() => {
    return new Map(this.displayRules().map((item) => [item.key, item.rule]));
  });

  constructor() {
    effect(() => {
      const rulesById = new Map(this.displayRules().map((item) => [item.key, item.rule]));
      this.rulesForm.patchValue(
        {
          r1: rulesById.get('r1')?.value ?? 50,
          r2: rulesById.get('r2')?.value ?? 1,
          r3: rulesById.get('r3')?.value ?? 20
        },
        { emitEvent: false }
      );
    });
  }

  ngOnInit(): void {
    this.facade.loadRules();
  }

  openConfirmModal(): void {
    this.showConfirmModal.set(true);
  }

  closeConfirmModal(): void {
    this.showConfirmModal.set(false);
  }

  confirmSave(): void {
    const updatedRules: ReadonlyArray<SystemRule> = this.displayRules().map((item) => ({
      ...item.rule,
      value: this.controlValueFor(item.key)
    }));

    this.facade.saveRules(updatedRules);
    this.showConfirmModal.set(false);
  }

  onRuleInput(key: 'r1' | 'r2' | 'r3', value: number): void {
    this.rulesForm.controls[key].setValue(Number.isFinite(value) ? value : 0);
  }

  controlValueFor(key: SystemRuleKey): number {
    return this.rulesForm.controls[key].value;
  }

  ruleFor(key: SystemRuleKey): SystemRule {
    return this.displayRulesByKey().get(key) ?? DEFAULT_SYSTEM_RULES.find((rule) => rule.id === key)!;
  }
}