import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

import { SystemRule } from '../../../../core/admin/models/system-rule.model';

@Component({
  selector: 'app-system-rule-row',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './system-rule-row.component.html',
  styleUrl: './system-rule-row.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SystemRuleRowComponent {
  readonly rule = input.required<SystemRule>();
  readonly value = input.required<number>();
  readonly controlName = input.required<string>();

  readonly changed = output<number>();

  onInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.changed.emit(Number(target?.value ?? 0));
  }
}
