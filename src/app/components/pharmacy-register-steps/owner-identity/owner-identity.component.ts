import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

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
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&._\-#])[A-Za-z\d@$!%*?&._\-#]{8,}$/)
      ]]
    });

    this.formReady.emit(this.identityForm);
  }

  // ── popup show/hide
  onPasswordFocus():  void { this.showPasswordPopup = true;  }
  onPasswordBlur():   void { this.showPasswordPopup = false; }

  // ── checkers individuels
  get passwordValue(): string {
    return this.identityForm.get('password')?.value || '';
  }

  get hasMinLength():   boolean { return this.passwordValue.length >= 8; }
  get hasUppercase():   boolean { return /[A-Z]/.test(this.passwordValue); }
  get hasLowercase():   boolean { return /[a-z]/.test(this.passwordValue); }
  get hasNumber():      boolean { return /\d/.test(this.passwordValue); }
  get hasSpecialChar(): boolean { return /[@$!%*?&._\-#]/.test(this.passwordValue); }

  isFieldInvalid(field: string): boolean {
    const control = this.identityForm.get(field);
    return !!(control && control.invalid && control.touched);
  }

  getFieldError(field: string): string {
    const control = this.identityForm.get(field);
    if (!control || !control.errors) return '';

    if (control.errors['required'])   return 'Ce champ est obligatoire';
    if (control.errors['email'])      return 'Email invalide';
    if (control.errors['minlength'])  return `Minimum ${control.errors['minlength'].requiredLength} caractères`;
    if (control.errors['pattern']) {
      if (field === 'phone')    return 'Numéro de téléphone invalide (8 chiffres)';
      if (field === 'password') return 'Doit contenir une majuscule, une minuscule, un chiffre et un caractère spécial';
    }

    return 'Champ invalide';
  }
}