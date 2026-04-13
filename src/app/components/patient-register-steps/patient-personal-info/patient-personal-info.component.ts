import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  output,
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
import { hasPasswordStrengthErrors, passwordStrengthValidator } from '../../../shared/validators/password-strength.validator';

export interface PatientIdentityFormModel {
  firstName: FormControl<string>;
  lastName: FormControl<string>;
  email: FormControl<string>;
  phone: FormControl<string>;
  password: FormControl<string>;
  confirmPassword: FormControl<string>;
}

@Component({
  selector: 'app-patient-personal-info',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PasswordRulesComponent],
  templateUrl: './patient-personal-info.component.html',
  styleUrl: './patient-personal-info.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientPersonalInfoComponent implements OnInit {
  readonly formReady = output<FormGroup<PatientIdentityFormModel>>();
  private readonly fb = inject(FormBuilder);

  personalForm!: FormGroup<PatientIdentityFormModel>;
  showPasswordPopup = false;

  ngOnInit(): void {
    this.personalForm = this.fb.nonNullable.group(
      {
        firstName: ['', [Validators.required]],
        lastName: ['', [Validators.required]],
        email: ['', [Validators.required, Validators.email]],
        phone: ['', [Validators.required]],
        password: ['', [Validators.required, passwordStrengthValidator]],
        confirmPassword: ['', [Validators.required]],
      },
      { validators: [passwordsMatchValidator('password', 'confirmPassword')] }
    );

    this.formReady.emit(this.personalForm);
  }

  isFieldInvalid(field: keyof PatientIdentityFormModel): boolean {
    const control = this.personalForm.controls[field];

    if (field === 'confirmPassword' && this.personalForm.errors?.['passwordMismatch'] && control?.touched) {
      return true;
    }

    return !!(control && control.invalid && control.touched);
  }

  onPasswordFocus(): void {
    this.showPasswordPopup = true;
  }

  onPasswordBlur(): void {
    this.showPasswordPopup = false;
  }

  get passwordValue(): string {
    return this.personalForm.get('password')?.value || '';
  }

  getFieldError(field: keyof PatientIdentityFormModel): string {
    const control = this.personalForm.controls[field];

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

    if (field === 'password' && hasPasswordStrengthErrors(control.errors)) {
      return 'Le mot de passe ne respecte pas toutes les règles';
    }

    return 'Champ invalide';
  }
}
