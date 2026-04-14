import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { merge, timer } from 'rxjs';

import { PatientAppFacade } from '../../../../../core/patient/facades/patient-app.facade';
import {
  EDIT_PERSONAL_INFO_DEFAULTS,
  EditPersonalInfoFormControls,
  EditPersonalInfoFormValue,
  PASSWORD_MOCK_CURRENT,
  PASSWORD_VISIBILITY_DEFAULTS,
  PasswordField,
  PasswordStrength,
  PasswordVisibilityState,
  SaveState
} from './edit-personal-info.model';

@Injectable({ providedIn: 'root' })
export class EditPersonalInfoFacade {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly patientFacade = inject(PatientAppFacade);
  private readonly router = inject(Router);

  readonly saveState = signal<SaveState>('idle');
  readonly passwordError = signal<string | null>(null);
  readonly passwordSuccess = signal(false);
  readonly showPasswords = signal<PasswordVisibilityState>(PASSWORD_VISIBILITY_DEFAULTS);

  readonly isSaving = computed(() => this.saveState() === 'saving');

  readonly form = this.formBuilder.group<EditPersonalInfoFormControls>({
    firstName: this.formBuilder.control(this.initialFormValue().firstName, {
      validators: [Validators.required]
    }),
    lastName: this.formBuilder.control(this.initialFormValue().lastName, {
      validators: [Validators.required]
    }),
    email: this.formBuilder.control(this.initialFormValue().email, {
      validators: [Validators.required, Validators.email]
    }),
    phone: this.formBuilder.control(this.initialFormValue().phone, {
      validators: [Validators.required]
    }),
    birthDate: this.formBuilder.control(this.initialFormValue().birthDate, {
      validators: [Validators.required]
    }),
    address: this.formBuilder.control(this.initialFormValue().address, {
      validators: [Validators.required]
    }),
    city: this.formBuilder.control(this.initialFormValue().city, {
      validators: [Validators.required]
    }),
    postalCode: this.formBuilder.control(this.initialFormValue().postalCode, {
      validators: [Validators.required]
    }),
    currentPassword: this.formBuilder.control(this.initialFormValue().currentPassword),
    newPassword: this.formBuilder.control(this.initialFormValue().newPassword),
    confirmPassword: this.formBuilder.control(this.initialFormValue().confirmPassword)
  });

  readonly passwordStrength = computed<PasswordStrength | null>(() => {
    const nextPassword = this.form.controls.newPassword.value;

    if (!nextPassword.length) {
      return null;
    }

    if (nextPassword.length < 6) {
      return { level: 'Faible', color: '#DC2626', width: '33%' };
    }

    if (nextPassword.length < 10) {
      return { level: 'Moyen', color: '#D97706', width: '66%' };
    }

    return { level: 'Fort', color: '#0EA5A4', width: '100%' };
  });

  readonly passwordMatchState = computed<'none' | 'match' | 'mismatch'>(() => {
    const nextPassword = this.form.controls.newPassword.value;
    const confirmedPassword = this.form.controls.confirmPassword.value;

    if (!confirmedPassword.length) {
      return 'none';
    }

    return confirmedPassword === nextPassword ? 'match' : 'mismatch';
  });

  readonly confirmBorderColor = computed<string | null>(() => {
    const matchState = this.passwordMatchState();

    if (matchState === 'mismatch') {
      return '#DC2626';
    }

    if (matchState === 'match' && this.form.controls.newPassword.value.length > 0) {
      return '#0EA5A4';
    }

    return null;
  });

  constructor() {
    this.bindPasswordFeedbackReset();
  }

  togglePasswordVisibility(field: PasswordField): void {
    this.showPasswords.update((current) => ({
      ...current,
      [field]: !current[field]
    }));
  }

  save(): void {
    if (this.isSaving()) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.passwordError.set(null);
    this.passwordSuccess.set(false);

    if (!this.validatePasswordSection()) {
      return;
    }

    this.saveState.set('saving');

    timer(800)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.saveState.set('success');
          void this.router.navigateByUrl('/patient/profile');
        },
        error: () => {
          this.saveState.set('error');
        }
      });
  }

  cancel(): void {
    void this.router.navigateByUrl('/patient/profile');
  }

  resetForm(): void {
    this.form.reset(this.initialFormValue());
    this.form.markAsPristine();
    this.form.markAsUntouched();
    this.passwordError.set(null);
    this.passwordSuccess.set(false);
    this.showPasswords.set(PASSWORD_VISIBILITY_DEFAULTS);
    this.saveState.set('idle');
  }

  private bindPasswordFeedbackReset(): void {
    merge(
      this.form.controls.currentPassword.valueChanges,
      this.form.controls.newPassword.valueChanges,
      this.form.controls.confirmPassword.valueChanges
    )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.passwordError.set(null);
        this.passwordSuccess.set(false);
      });
  }

  private validatePasswordSection(): boolean {
    if (!this.hasPendingPasswordChange()) {
      return true;
    }

    const currentPassword = this.form.controls.currentPassword.value;
    const nextPassword = this.form.controls.newPassword.value;
    const confirmedPassword = this.form.controls.confirmPassword.value;

    if (!currentPassword.length) {
      this.passwordError.set('Veuillez saisir votre mot de passe actuel.');
      return false;
    }

    if (currentPassword !== PASSWORD_MOCK_CURRENT) {
      this.passwordError.set('Mot de passe actuel incorrect.');
      return false;
    }

    if (nextPassword.length < 6) {
      this.passwordError.set('Le nouveau mot de passe doit contenir au moins 6 caracteres.');
      return false;
    }

    if (nextPassword !== confirmedPassword) {
      this.passwordError.set('Les mots de passe ne correspondent pas.');
      return false;
    }

    this.passwordSuccess.set(true);
    return true;
  }

  private hasPendingPasswordChange(): boolean {
    const { currentPassword, newPassword, confirmPassword } = this.form.getRawValue();

    return Boolean(currentPassword || newPassword || confirmPassword);
  }

  private initialFormValue(): EditPersonalInfoFormValue {
    const [firstName = '', lastName = ''] = this.patientFacade.userName.split(' ');

    return {
      ...EDIT_PERSONAL_INFO_DEFAULTS,
      firstName,
      lastName
    };
  }
}