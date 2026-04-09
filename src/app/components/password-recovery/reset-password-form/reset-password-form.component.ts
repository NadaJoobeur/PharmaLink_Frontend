import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PasswordRulesComponent } from '../../../shared/components/password-rules/password-rules.component';
import { passwordsMatchValidator } from '../../../shared/validators/password-match.validator';
import { hasPasswordStrengthErrors, passwordStrengthValidator } from '../../../shared/validators/password-strength.validator';
import { PasswordFlowMode } from '../../../core/auth/models/password-flow.model';

@Component({
  selector: 'app-reset-password-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PasswordRulesComponent],
  templateUrl: './reset-password-form.component.html',
  styleUrl: './reset-password-form.component.scss',
})
export class ResetPasswordFormComponent {
  @Output() submitPassword = new EventEmitter<string>();
  @Input() mode: PasswordFlowMode = 'reset';
  error = '';
  showNewPassword = false;
  showConfirmPassword = false;
  showPasswordPopup = false;

  form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group(
      {
        newPassword: ['', [Validators.required, passwordStrengthValidator]],
        confirmPassword: ['', [Validators.required]],
      },
      { validators: [passwordsMatchValidator('newPassword', 'confirmPassword')] }
    );
  }

  onSubmit(): void {
    this.error = '';

    const newPasswordControl = this.form.get('newPassword');
    const confirmPasswordControl = this.form.get('confirmPassword');
    const newPassword = (newPasswordControl?.value || '').trim();
    const confirmPassword = (confirmPasswordControl?.value || '').trim();

    if (!newPassword || !confirmPassword || newPasswordControl?.errors?.['required'] || confirmPasswordControl?.errors?.['required']) {
      this.error = 'Veuillez remplir tous les champs.';
      return;
    }

    if (hasPasswordStrengthErrors(newPasswordControl?.errors)) {
      this.error = 'Le mot de passe ne respecte pas toutes les règles.';
      return;
    }

    if (this.form.errors?.['passwordMismatch'] || newPassword !== confirmPassword) {
      this.error = 'Les mots de passe ne correspondent pas.';
      return;
    }

    this.submitPassword.emit(newPassword);
  }

  onPasswordFocus(): void {
    this.showPasswordPopup = true;
  }

  onPasswordBlur(): void {
    this.showPasswordPopup = false;
  }

  get passwordValue(): string {
    return this.form.get('newPassword')?.value || '';
  }
}
