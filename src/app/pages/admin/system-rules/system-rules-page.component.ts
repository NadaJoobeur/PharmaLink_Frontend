import { ChangeDetectionStrategy, Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';
import { timer } from 'rxjs';
import { LucideAngularModule, MapPin, Save, X } from 'lucide-angular';

import { DEFAULT_SYSTEM_RULES, SystemRuleKey } from '../../../../core/admin/constants/system-rules.constants';
import { SystemRulesFacade } from '../../../../core/admin/facades/system-rules.facade';
import { SystemRule } from '../../../../core/admin/models/system-rule.model';
import { AdminAlertBannerComponent, AdminBannerType } from '../../../shared/components/admin/admin-alert-banner/admin-alert-banner.component';
import { AdminConfirmModalComponent } from '../../../shared/components/admin/admin-confirm-modal/admin-confirm-modal.component';
import { AdminPageHeaderComponent } from '../../../shared/components/admin/admin-page-header/admin-page-header.component';
import { SystemRuleRowComponent } from './components/system-rule-row.component';

type RulesForm = Record<SystemRuleKey, FormControl<number>>;

interface SystemRuleDisplayItem {
  readonly key: SystemRuleKey;
  readonly rule: SystemRule;
}

interface ToastViewModel {
  readonly type: AdminBannerType;
  readonly message: string;
}

const systemRulesRangeValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  const form = control as FormGroup<RulesForm>;
  const min = form.controls.r2.value;
  const max = form.controls.r1.value;

  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return null;
  }

  return min <= max ? null : { invalidRadiusRange: true };
};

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
  readonly closeIcon = X;

  private readonly facade = inject(SystemRulesFacade);
  private readonly formVersion = signal(0);

  private readonly rangeErrorToastVisible = signal<boolean>(false);
  private rangeErrorToastVersion = 0;

  readonly rules = this.facade.rules;
  readonly loading = this.facade.loading;
  readonly error = this.facade.error;
  readonly success = this.facade.success;

  readonly showConfirmModal = signal<boolean>(false);

  readonly rulesForm = new FormGroup<RulesForm>(
    {
      r1: new FormControl<number>(50, { nonNullable: true, validators: [Validators.min(1)] }),
      r2: new FormControl<number>(1, { nonNullable: true, validators: [Validators.min(0)] }),
      r3: new FormControl<number>(20, { nonNullable: true, validators: [Validators.min(1)] })
    },
    { validators: [systemRulesRangeValidator] }
  );

  readonly hasRangeError = computed(() => {
    this.formVersion();
    return this.rulesForm.hasError('invalidRadiusRange');
  });

  readonly hasBlockingFieldErrors = computed(() => {
    this.formVersion();

    return this.rulesForm.controls.r1.invalid
      || this.rulesForm.controls.r2.invalid
      || this.rulesForm.controls.r3.invalid;
  });

  readonly canSubmit = computed(() => !this.loading() && !this.hasBlockingFieldErrors());

  readonly activeToast = computed<ToastViewModel | null>(() => {
    if (this.rangeErrorToastVisible()) {
      return {
        type: 'error',
        message: 'Le rayon maximal doit etre superieur ou egal au rayon minimal.'
      };
    }

    if (this.error()) {
      return {
        type: 'error',
        message: this.error() ?? ''
      };
    }

    if (this.success()) {
      return {
        type: 'success',
        message: this.success() ?? ''
      };
    }

    return null;
  });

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

      this.rulesForm.updateValueAndValidity({ emitEvent: false });
      this.refreshFormState();
    });
  }

  ngOnInit(): void {
    this.facade.loadRules();
  }

  openConfirmModal(): void {
    if (!this.canSubmit()) {
      this.rulesForm.markAllAsTouched();
      this.refreshFormState();
      return;
    }

    if (this.hasRangeError()) {
      this.showRangeErrorToast();
      return;
    }

    this.showConfirmModal.set(true);
  }

  closeConfirmModal(): void {
    this.showConfirmModal.set(false);
  }

  confirmSave(): void {
    if (!this.canSubmit() || this.hasRangeError()) {
      this.showConfirmModal.set(false);

      if (this.hasRangeError()) {
        this.showRangeErrorToast();
      }

      return;
    }

    const updatedRules: ReadonlyArray<SystemRule> = this.displayRules().map((item) => ({
      ...item.rule,
      value: this.controlValueFor(item.key)
    }));

    this.facade.saveRules(updatedRules);
    this.showConfirmModal.set(false);
  }

  onRuleInput(key: 'r1' | 'r2' | 'r3', value: number): void {
    const control = this.rulesForm.controls[key];
    control.setValue(Number.isFinite(value) ? value : 0);
    control.markAsDirty();
    control.markAsTouched();
    this.rulesForm.updateValueAndValidity();
    this.refreshFormState();
  }

  dismissToast(): void {
    if (this.rangeErrorToastVisible()) {
      this.rangeErrorToastVersion += 1;
      this.rangeErrorToastVisible.set(false);
      return;
    }

    if (this.error()) {
      this.facade.clearError();
      return;
    }

    if (this.success()) {
      this.facade.clearSuccess();
    }
  }

  controlValueFor(key: SystemRuleKey): number {
    return this.rulesForm.controls[key].value;
  }

  ruleFor(key: SystemRuleKey): SystemRule {
    return this.displayRulesByKey().get(key) ?? DEFAULT_SYSTEM_RULES.find((rule) => rule.id === key)!;
  }

  // Force le recalcul des etats derives du formulaire.
  private refreshFormState(): void {
    this.formVersion.update((value) => value + 1);
  }

  // Affiche le toast metier puis le masque automatiquement.
  private showRangeErrorToast(): void {
    const version = ++this.rangeErrorToastVersion;
    this.rangeErrorToastVisible.set(true);

    timer(3500).subscribe(() => {
      if (this.rangeErrorToastVersion === version) {
        this.rangeErrorToastVisible.set(false);
      }
    });
  }
}
