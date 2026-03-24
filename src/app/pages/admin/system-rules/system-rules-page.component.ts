import { ChangeDetectionStrategy, Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { SystemRulesFacade } from '../../../core/admin/facades/system-rules.facade';
import { SystemRule } from '../../../core/admin/models/system-rule.model';
import { AdminAlertBannerComponent } from '../../../shared/components/admin/admin-alert-banner/admin-alert-banner.component';
import { AdminConfirmModalComponent } from '../../../shared/components/admin/admin-confirm-modal/admin-confirm-modal.component';
import { AdminPageHeaderComponent } from '../../../shared/components/admin/admin-page-header/admin-page-header.component';
import { SystemRuleRowComponent } from './components/system-rule-row.component';

interface RulesForm {
  r1: FormControl<number>;
  r2: FormControl<number>;
  r3: FormControl<number>;
}

@Component({
  selector: 'app-system-rules-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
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

  constructor() {
    effect(() => {
      const rules = this.rules();
      if (rules.length >= 3) {
        this.rulesForm.patchValue(
          {
            r1: rules[0].value,
            r2: rules[1].value,
            r3: rules[2].value
          },
          { emitEvent: false }
        );
      }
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
    const currentRules = this.rules();
    if (currentRules.length < 3) {
      return;
    }

    const updatedRules: ReadonlyArray<SystemRule> = [
      { ...currentRules[0], value: this.rulesForm.controls.r1.value },
      { ...currentRules[1], value: this.rulesForm.controls.r2.value },
      { ...currentRules[2], value: this.rulesForm.controls.r3.value }
    ];

    this.facade.saveRules(updatedRules);
    this.showConfirmModal.set(false);
  }

  onRuleInput(key: 'r1' | 'r2' | 'r3', value: number): void {
    this.rulesForm.controls[key].setValue(Number.isFinite(value) ? value : 0);
  }
}
