import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-patient-personal-info',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './patient-personal-info.component.html',
  styleUrl: './patient-personal-info.component.scss',
})
export class PatientPersonalInfoComponent implements OnInit {
  @Output() formReady = new EventEmitter<FormGroup>();

  personalForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.personalForm = this.fb.group(
      {
        firstName: ['', [Validators.required]],
        lastName: ['', [Validators.required]],
        email: ['', [Validators.required, Validators.email]],
        phone: ['', [Validators.required]],
        password: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', [Validators.required]],
      },
      { validators: [this.passwordsMatchValidator] }
    );

    this.formReady.emit(this.personalForm);
  }

  isFieldInvalid(field: string): boolean {
    const control = this.personalForm.get(field);
    return !!(control && control.invalid && control.touched);
  }

  getFieldError(field: string): string {
    const control = this.personalForm.get(field);
    if (!control) {
      return '';
    }

    if (field === 'confirmPassword' && this.personalForm.errors?.['passwordMismatch'] && control.touched) {
      return 'Les mots de passe ne correspondent pas';
    }

    if (!control.errors) {
      return '';
    }

    if (control.errors['required']) {
      if (field === 'firstName') return 'Le prénom est requis';
      if (field === 'lastName') return 'Le nom est requis';
      if (field === 'email') return "L'email est requis";
      if (field === 'phone') return 'Le téléphone est requis';
      if (field === 'password') return 'Le mot de passe est requis';
      if (field === 'confirmPassword') return 'La confirmation est requise';
    }

    if (control.errors['email']) {
      return 'Email invalide';
    }

    if (control.errors['minlength'] && field === 'password') {
      return 'Minimum 8 caractères';
    }

    return 'Champ invalide';
  }

  private passwordsMatchValidator(form: FormGroup): null | { passwordMismatch: true } {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;

    if (!password || !confirmPassword) {
      return null;
    }

    return password === confirmPassword ? null : { passwordMismatch: true };
  }
}
