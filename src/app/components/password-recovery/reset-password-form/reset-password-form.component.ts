import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-reset-password-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './reset-password-form.component.html',
  styleUrl: './reset-password-form.component.scss',
})
export class ResetPasswordFormComponent {
  @Output() submitPassword = new EventEmitter<string>();

  error = '';
  showNewPassword = false;
  showConfirmPassword = false;

  form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group(
      {
        newPassword: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', [Validators.required]],
      },
      { validators: [this.matchPasswordsValidator] }
    );
  }

  onSubmit(): void {
    this.error = '';

    const newPassword = (this.form.get('newPassword')?.value || '').trim();
    const confirmPassword = (this.form.get('confirmPassword')?.value || '').trim();

    if (!newPassword || !confirmPassword) {
      this.error = 'Veuillez remplir tous les champs.';
      return;
    }

    if (newPassword.length < 8) {
      this.error = 'Le mot de passe doit contenir au moins 8 caractères.';
      return;
    }

    if (newPassword !== confirmPassword) {
      this.error = 'Les mots de passe ne correspondent pas.';
      return;
    }

    this.submitPassword.emit(newPassword);
  }

  private matchPasswordsValidator(form: FormGroup): null | { passwordMismatch: true } {
    const newPassword = form.get('newPassword')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;

    if (!newPassword || !confirmPassword) {
      return null;
    }

    return newPassword === confirmPassword ? null : { passwordMismatch: true };
  }
}
