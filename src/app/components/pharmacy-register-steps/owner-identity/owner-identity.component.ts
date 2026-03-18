import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';

// ── Validateur personnalisé hors de la classe
function passwordStrengthValidator(control: AbstractControl): ValidationErrors | null {
  const value: string = control.value || '';

  if (!value) return null; // laisse Validators.required gérer le cas vide

  const errors: ValidationErrors = {};

  if (value.length < 8)                          errors['minLength']    = true;
  if (!/[A-Z]/.test(value))                      errors['uppercase']    = true;
  if (!/[a-z]/.test(value))                      errors['lowercase']    = true;
  if (!/\d/.test(value))                         errors['number']       = true;
  if (!/[@$!%*?&._\-#]/.test(value))             errors['specialChar']  = true;

  return Object.keys(errors).length > 0 ? errors : null;
}

@Component({
  selector: 'app-owner-identity',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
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
        passwordStrengthValidator   // ← un seul validateur custom
      ]]
    });

    this.formReady.emit(this.identityForm);
  }

  onPasswordFocus(): void { this.showPasswordPopup = true;  }
  onPasswordBlur():  void { this.showPasswordPopup = false; }

  get passwordValue(): string {
    return this.identityForm.get('password')?.value || '';
  }

  // ── checkers individuels basés sur la valeur live
  get hasMinLength():   boolean { return this.passwordValue.length >= 8; }
  get hasUppercase():   boolean { return /[A-Z]/.test(this.passwordValue); }
  get hasLowercase():   boolean { return /[a-z]/.test(this.passwordValue); }
  get hasNumber():      boolean { return /\d/.test(this.passwordValue); }
  get hasSpecialChar(): boolean { return /[@$!%*?&._\-#]/.test(this.passwordValue); }

  // ── password entièrement valide
  get isPasswordValid(): boolean {
    return this.hasMinLength &&
           this.hasUppercase &&
           this.hasLowercase &&
           this.hasNumber    &&
           this.hasSpecialChar;
  }

  isFieldInvalid(field: string): boolean {
    const control = this.identityForm.get(field);
    return !!(control && control.invalid && control.touched);
  }

  getFieldError(field: string): string {
    const control = this.identityForm.get(field);
    if (!control || !control.errors) return '';

    if (control.errors['required'])  return 'Ce champ est obligatoire';
    if (control.errors['email'])     return 'Email invalide';
    if (control.errors['minlength']) return `Minimum ${control.errors['minlength'].requiredLength} caractères`;
    if (control.errors['pattern']) {
      if (field === 'phone') return 'Numéro de téléphone invalide (8 chiffres)';
    }

    // erreurs du validateur custom password
    if (field === 'password' && (
      control.errors['minLength']   ||
      control.errors['uppercase']   ||
      control.errors['lowercase']   ||
      control.errors['number']      ||
      control.errors['specialChar']
    )) {
      return 'Le mot de passe ne respecte pas toutes les règles';
    }

    return 'Champ invalide';
  }
}