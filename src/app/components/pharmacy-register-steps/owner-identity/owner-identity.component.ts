import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PasswordRulesComponent } from '../../../shared/components/password-rules/password-rules.component';
import { passwordsMatchValidator } from '../../../shared/validators/password-match.validator';
import { hasPasswordStrengthErrors, passwordStrengthValidator } from '../../../shared/validators/password-strength.validator';

@Component({
  selector: 'app-owner-identity',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PasswordRulesComponent],
  templateUrl: './owner-identity.component.html',
  styleUrl: './owner-identity.component.scss'
})
export class OwnerIdentityComponent implements OnInit {

  @Output() formReady = new EventEmitter<FormGroup>();

  identityForm!: FormGroup;
  showPasswordPopup = false;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.identityForm = this.fb.group({
      ownerName: ['', [Validators.required, Validators.minLength(3)]],
      email:     ['', [Validators.required, Validators.email]],
      phone:     ['', [Validators.required, Validators.pattern(/^[0-9]{8}$/)]],
      password:  ['', [
        Validators.required,
        passwordStrengthValidator
      ]],
      confirmPassword: ['', [Validators.required]]
    }, {
      validators: [passwordsMatchValidator('password', 'confirmPassword')]
    });

    this.formReady.emit(this.identityForm);
  }

  onPasswordFocus(): void { this.showPasswordPopup = true;  }
  onPasswordBlur():  void { this.showPasswordPopup = false; }

  get passwordValue(): string {
    return this.identityForm.get('password')?.value || '';
  }

  isFieldInvalid(field: string): boolean {
    const control = this.identityForm.get(field);

    if (field === 'confirmPassword' && this.identityForm.errors?.['passwordMismatch'] && control?.touched) {
      return true;
    }

    return !!(control && control.invalid && control.touched);
  }

  getFieldError(field: string): string {
    const control = this.identityForm.get(field);
    if (!control) return '';

    if (field === 'confirmPassword' && this.identityForm.errors?.['passwordMismatch'] && control.touched) {
      return 'Les mots de passe ne correspondent pas';
    }

    if (!control.errors) return '';

    if (control.errors['required'])  return 'Ce champ est obligatoire';
    if (control.errors['email'])     return 'Email invalide';
    if (control.errors['minlength']) return `Minimum ${control.errors['minlength'].requiredLength} caractères`;
    if (control.errors['pattern']) {
      if (field === 'phone') return 'Numéro de téléphone invalide (8 chiffres)';
    }

    if (field === 'password' && hasPasswordStrengthErrors(control.errors)) {
      return 'Le mot de passe ne respecte pas toutes les règles';
    }

    return 'Champ invalide';
  }
}