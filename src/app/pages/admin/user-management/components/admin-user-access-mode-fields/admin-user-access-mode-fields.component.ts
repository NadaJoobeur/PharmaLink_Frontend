import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { AdminPasswordMode } from '../../../../../../core/admin/models/admin-user-create.model';
import { PasswordRulesComponent } from '../../../../../shared/components/password-rules/password-rules.component';
import { getPasswordRulesState } from '../../../../../shared/validators/password-strength.validator';

// Gere l affichage du mode d acces initial et du mot de passe manuel.
@Component({
  selector: 'app-admin-user-access-mode-fields',
  standalone: true,
  imports: [ReactiveFormsModule, PasswordRulesComponent],
  templateUrl: './admin-user-access-mode-fields.component.html',
  styleUrl: './admin-user-access-mode-fields.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminUserAccessModeFieldsComponent {
  readonly passwordModeControl = input.required<FormControl<AdminPasswordMode>>();
  readonly passwordControl = input.required<FormControl<string>>();
  readonly showPassword = signal(false);
  readonly rulesVisible = signal(false);

  protected isSelected(mode: AdminPasswordMode): boolean {
    return this.passwordModeControl().value === mode;
  }

  protected isManualMode(): boolean {
    return this.passwordModeControl().value === 'MANUAL';
  }

  protected getPasswordValue(): string {
    return this.passwordControl().value ?? '';
  }

  protected togglePasswordVisibility(): void {
    this.showPassword.update((value) => !value);
  }

  protected selectMode(mode: AdminPasswordMode): void {
    if (this.passwordModeControl().value !== mode) {
      this.passwordModeControl().setValue(mode);
      this.passwordModeControl().markAsDirty();
      this.passwordModeControl().markAsTouched();
    }
  }

  protected onPasswordFocus(): void {
    this.rulesVisible.set(true);
  }

  protected onPasswordBlur(): void {
    this.rulesVisible.set(false);
    this.passwordControl().markAsTouched();
  }

  protected shouldShowRules(): boolean {
    return this.isManualMode() && (this.rulesVisible() || this.getPasswordValue().length > 0);
  }

  protected hasPasswordError(): boolean {
    const control = this.passwordControl();
    return !!(control.invalid && (control.touched || control.dirty));
  }

  protected strengthLabel(): string {
    const score = this.strengthScore();

    if (score <= 2) {
      return 'Faible';
    }

    if (score <= 4) {
      return 'Moyen';
    }

    return 'Fort';
  }

  protected strengthClass(): string {
    const score = this.strengthScore();

    if (score <= 2) {
      return 'admin-user-access-mode-fields__strength-fill--weak';
    }

    if (score <= 4) {
      return 'admin-user-access-mode-fields__strength-fill--medium';
    }

    return 'admin-user-access-mode-fields__strength-fill--strong';
  }

  protected strengthWidth(): string {
    return `${Math.max(this.strengthScore(), 1) * 20}%`;
  }

  private strengthScore(): number {
    const rules = getPasswordRulesState(this.getPasswordValue());
    return Object.values(rules).filter(Boolean).length;
  }
}
