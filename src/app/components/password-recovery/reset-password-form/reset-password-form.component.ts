import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { PasswordRulesComponent } from '../../../shared/components/password-rules/password-rules.component';
import { passwordsMatchValidator } from '../../../shared/validators/password-match.validator';
import {
  hasPasswordStrengthErrors,
  passwordStrengthValidator,
} from '../../../shared/validators/password-strength.validator';
import { PasswordFlowMode } from '../../../../core/auth/models/password-flow.model';
import { ResetPasswordPayload } from '../../../pages/auth/reset-password/reset-password.model';

type ActivationTarget = 'pharmacien' | 'assistant';

interface ResetPasswordFormModel {
  newPassword: FormControl<string>;
  confirmPassword: FormControl<string>;
}

@Component({
  selector: 'app-reset-password-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PasswordRulesComponent],
  templateUrl: './reset-password-form.component.html',
  styleUrl: './reset-password-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResetPasswordFormComponent {
  private readonly fb = inject(FormBuilder);

  readonly mode = input<PasswordFlowMode>('reset');
  readonly activationTarget = input<ActivationTarget>('pharmacien');
  readonly loading = input(false);
  readonly errorMessage = input<string | null>(null);
  readonly submitPassword = output<ResetPasswordPayload>();

  readonly showNewPassword = signal(false);
  readonly showConfirmPassword = signal(false);
  readonly showPasswordPopup = signal(false);

  readonly form: FormGroup<ResetPasswordFormModel> = this.fb.nonNullable.group(
    {
      newPassword: ['', [Validators.required, passwordStrengthValidator]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: [passwordsMatchValidator('newPassword', 'confirmPassword')] }
  );

  get title(): string {
    if (this.mode() === 'reset') {
      return 'Réinitialiser le mot de passe';
    }

    return this.activationTarget() === 'assistant'
      ? 'Activer votre compte assistant'
      : 'Activer votre compte pharmacien';
  }

  get subtitle(): string {
    if (this.mode() === 'reset') {
      return 'Créez un nouveau mot de passe sécurisé';
    }

    return 'Définissez votre mot de passe pour finaliser l’activation de votre compte.';
  }

  get submitLabel(): string {
    if (this.mode() === 'reset') {
      return 'Réinitialiser le mot de passe';
    }

    return 'Activer mon compte';
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitPassword.emit({
      newPassword: this.form.controls.newPassword.value.trim(),
      confirmPassword: this.form.controls.confirmPassword.value.trim(),
    });
  }

  isFieldInvalid(field: keyof ResetPasswordFormModel): boolean {
    const control = this.form.controls[field];

    if (
      field === 'confirmPassword' &&
      this.form.errors?.['passwordMismatch'] &&
      control.touched
    ) {
      return true;
    }

    return !!(control.invalid && control.touched);
  }

  getFieldError(field: keyof ResetPasswordFormModel): string {
    const control = this.form.controls[field];

    if (
      !control.errors &&
      !(field === 'confirmPassword' && this.form.errors?.['passwordMismatch'])
    ) {
      return '';
    }

    if (control.errors?.['required']) {
      if (field === 'newPassword') {
        return 'Veuillez renseigner un mot de passe.';
      }

      return 'Veuillez confirmer votre mot de passe.';
    }

    if (field === 'newPassword' && hasPasswordStrengthErrors(control.errors)) {
      return 'Le mot de passe ne respecte pas toutes les règles.';
    }

    if (field === 'confirmPassword' && this.form.errors?.['passwordMismatch']) {
      return 'Les mots de passe ne correspondent pas.';
    }

    return 'Champ invalide.';
  }

  toggleNewPasswordVisibility(): void {
    this.showNewPassword.update((value) => !value);
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword.update((value) => !value);
  }

  onPasswordFocus(): void {
    this.showPasswordPopup.set(true);
  }

  onPasswordBlur(): void {
    this.showPasswordPopup.set(false);
  }

  get passwordValue(): string {
    return this.form.controls.newPassword.value;
  }
}