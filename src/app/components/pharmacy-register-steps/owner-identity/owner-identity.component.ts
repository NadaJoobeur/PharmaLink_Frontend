import { Component, OnInit, Output, EventEmitter, inject, ChangeDetectionStrategy } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { PasswordRulesComponent } from '../../../shared/components/password-rules/password-rules.component';

function passwordStrengthValidator(control: AbstractControl): ValidationErrors | null {
  const value: string = control.value || '';
  if (!value) return null;

  const errors: ValidationErrors = {};
  if (value.length < 8)              errors['minLength']   = true;
  if (!/[A-Z]/.test(value))          errors['uppercase']   = true;
  if (!/[a-z]/.test(value))          errors['lowercase']   = true;
  if (!/\d/.test(value))             errors['number']      = true;
  if (!/[@$!%*?&._\-#]/.test(value)) errors['specialChar'] = true;

  return Object.keys(errors).length > 0 ? errors : null;
}

function passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
  const password        = group.get('password')?.value;
  const confirmPassword = group.get('confirmPassword')?.value;
  if (!password || !confirmPassword) return null;
  return password === confirmPassword ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-owner-identity',
  standalone: true,
  imports: [ReactiveFormsModule, PasswordRulesComponent],
  templateUrl: './owner-identity.component.html',
  styleUrl: './owner-identity.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OwnerIdentityComponent implements OnInit {

  @Output() formReady = new EventEmitter<FormGroup>();

  private readonly fb = inject(FormBuilder);

  identityForm!: FormGroup;
  showPasswordPopup = false;

  ngOnInit(): void {
    this.identityForm = this.fb.group({
      ownerName: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(60),
        Validators.pattern(/^[a-zA-Z\u00C0-\u017F\s''\-]+$/)
      ]],
      email: ['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/)
      ]],
      phone: ['', [
        Validators.required,
        Validators.pattern(/^[24579][0-9]{7}$/)
      ]],
      password: ['', [
        Validators.required,
        Validators.maxLength(64),
        passwordStrengthValidator
      ]],
      confirmPassword: ['', [
        Validators.required,
        Validators.minLength(8)
      ]]
    }, { validators: passwordMatchValidator });

    this.formReady.emit(this.identityForm);
  }

  onPasswordFocus(): void { this.showPasswordPopup = true;  }
  onPasswordBlur():  void { this.showPasswordPopup = false; }

  get passwordValue(): string {
    return this.identityForm.get('password')?.value || '';
  }

  get hasMinLength():   boolean { return this.passwordValue.length >= 8; }
  get hasUppercase():   boolean { return /[A-Z]/.test(this.passwordValue); }
  get hasLowercase():   boolean { return /[a-z]/.test(this.passwordValue); }
  get hasNumber():      boolean { return /\d/.test(this.passwordValue); }
  get hasSpecialChar(): boolean { return /[@$!%*?&._\-#]/.test(this.passwordValue); }

  get isPasswordMismatch(): boolean {
    return !!(
      this.identityForm.errors?.['passwordMismatch'] &&
      this.identityForm.get('confirmPassword')?.touched
    );
  }

  isFieldInvalid(field: string): boolean {
    const control = this.identityForm.get(field);
    if (field === 'confirmPassword' && this.isPasswordMismatch) return true;
    return !!(control?.invalid && control?.touched);
  }

  getFieldError(field: string): string {
    const errors = this.identityForm.get(field)?.errors;
    if (!errors) return '';

    if (errors['required'])   return 'Ce champ est obligatoire';
    if (errors['minlength'])  return `Minimum ${errors['minlength'].requiredLength} caractères`;
    if (errors['maxlength'])  return `Maximum ${errors['maxlength'].requiredLength} caractères`;

    if (errors['pattern']) {
      if (field === 'email')     return 'Email invalide (ex: nom@domaine.com)';
      if (field === 'phone')     return 'Numéro invalide (8 chiffres, commence par 2, 4, 5, 7 ou 9)';
      if (field === 'ownerName') return 'Le nom ne doit contenir que des lettres';
    }

    if (field === 'password' && (
      errors['minLength']  || errors['uppercase'] || errors['lowercase'] ||
      errors['number']     || errors['specialChar']
    )) return 'Le mot de passe ne respecte pas toutes les règles';

    return 'Champ invalide';
  }
}