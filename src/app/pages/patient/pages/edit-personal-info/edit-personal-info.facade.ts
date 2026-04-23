import { DestroyRef, Injectable, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { merge } from 'rxjs';

import { PatientAppFacade } from '../../../../../core/patient/facades/patient-app.facade';
import {
  EDIT_PERSONAL_INFO_DEFAULTS,
  EditPersonalInfoFormControls,
  EditPersonalInfoFormValue,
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
    firstName: this.formBuilder.control('', { validators: [Validators.required] }),
    lastName: this.formBuilder.control('', { validators: [Validators.required] }),
    email: this.formBuilder.control('', {
      validators: [Validators.required, Validators.email]
    }),
    phone: this.formBuilder.control('', {
      validators: [Validators.required]
    }),
    birthDate: this.formBuilder.control('', {
      validators: [Validators.required]
    }),
    address: this.formBuilder.control('', {
      validators: [Validators.required]
    }),
    city: this.formBuilder.control('', {
      validators: [Validators.required]
    }),
    postalCode: this.formBuilder.control('', {
      validators: [Validators.required]
    }),
    currentPassword: this.formBuilder.control(''),
    newPassword: this.formBuilder.control(''),
    confirmPassword: this.formBuilder.control('')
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
    this.patientFacade.initialize();
    this.bindPasswordFeedbackReset();
    this.bindProfileToForm();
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

    this.saveState.set('saving');

    const formValue = this.form.getRawValue();

    this.patientFacade
      .saveProfile({
        firstName: formValue.firstName.trim(),
        lastName: formValue.lastName.trim(),
        email: formValue.email.trim().toLowerCase(),
        phone: formValue.phone.trim(),
        birthDate: formValue.birthDate,
        address: formValue.address.trim(),
        city: formValue.city.trim(),
        postalCode: formValue.postalCode.trim()
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((profile) => {
        if (!profile) {
          this.saveState.set('error');
          this.passwordError.set('Impossible de mettre a jour le profil. Veuillez reessayer.');
          return;
        }

        this.saveState.set('success');
        this.passwordSuccess.set(false);
        void this.router.navigateByUrl('/patient/profile');
      });
  }

  savePasswordOnly(): void {
    if (this.isSaving()) {
      return;
    }

    this.passwordError.set(null);
    this.passwordSuccess.set(false);

    if (!this.validatePasswordSection(true)) {
      return;
    }

    const profile = this.patientFacade.profile();

    if (!profile) {
      this.saveState.set('error');
      this.passwordError.set('Impossible de charger votre profil. Veuillez reessayer.');
      return;
    }

    this.saveState.set('saving');

    const formValue = this.form.getRawValue();

    this.patientFacade
      .saveProfile({
        firstName: profile.firstName.trim(),
        lastName: profile.lastName.trim(),
        email: profile.email.trim().toLowerCase(),
        phone: profile.phone.trim(),
        birthDate: profile.birthDate,
        address: profile.address.trim(),
        city: profile.city.trim(),
        postalCode: profile.postalCode.trim(),
        currentPassword: formValue.currentPassword || undefined,
        newPassword: formValue.newPassword || undefined,
        confirmPassword: formValue.confirmPassword || undefined
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((updatedProfile) => {
        if (!updatedProfile) {
          this.saveState.set('error');
          this.passwordError.set('Impossible de modifier le mot de passe. Veuillez reessayer.');
          return;
        }

        this.saveState.set('success');
        this.passwordSuccess.set(true);
        void this.router.navigateByUrl('/patient/profile');
      });
  }

  cancel(): void {
    void this.router.navigateByUrl('/patient/profile');
  }

  resetForm(): void {
    const profile = this.patientFacade.profile();

    if (profile) {
      this.form.reset({
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: profile.email,
        phone: profile.phone,
        birthDate: profile.birthDate,
        address: profile.address,
        city: profile.city,
        postalCode: profile.postalCode,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } else {
      this.form.reset(this.initialFormValue());
    }

    this.form.markAsPristine();
    this.form.markAsUntouched();
    this.passwordError.set(null);
    this.passwordSuccess.set(false);
    this.showPasswords.set(PASSWORD_VISIBILITY_DEFAULTS);
    this.saveState.set('idle');
  }

  resetPasswordSection(): void {
    this.form.patchValue(
      {
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      },
      { emitEvent: false }
    );
    this.form.controls.currentPassword.markAsPristine();
    this.form.controls.newPassword.markAsPristine();
    this.form.controls.confirmPassword.markAsPristine();
    this.form.controls.currentPassword.markAsUntouched();
    this.form.controls.newPassword.markAsUntouched();
    this.form.controls.confirmPassword.markAsUntouched();

    this.passwordError.set(null);
    this.passwordSuccess.set(false);
    this.showPasswords.set(PASSWORD_VISIBILITY_DEFAULTS);

    if (this.saveState() !== 'saving') {
      this.saveState.set('idle');
    }
  }

  private bindProfileToForm(): void {
    effect(
      () => {
        const profile = this.patientFacade.profile();
        if (!profile) {
          return;
        }

        this.form.patchValue(
          {
            firstName: profile.firstName,
            lastName: profile.lastName,
            email: profile.email,
            phone: profile.phone,
            birthDate: profile.birthDate,
            address: profile.address,
            city: profile.city,
            postalCode: profile.postalCode
          },
          { emitEvent: false }
        );
      },
      { allowSignalWrites: true }
    );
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

  private validatePasswordSection(requireChange: boolean = false): boolean {
    if (!this.hasPendingPasswordChange()) {
      if (requireChange) {
        this.passwordError.set('Veuillez renseigner les champs de mot de passe.');
        return false;
      }

      return true;
    }

    const currentPassword = this.form.controls.currentPassword.value;
    const nextPassword = this.form.controls.newPassword.value;
    const confirmedPassword = this.form.controls.confirmPassword.value;

    if (!currentPassword.length) {
      this.passwordError.set('Veuillez saisir votre mot de passe actuel.');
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

    return true;
  }

  private hasPendingPasswordChange(): boolean {
    const { currentPassword, newPassword, confirmPassword } = this.form.getRawValue();

    return Boolean(currentPassword || newPassword || confirmPassword);
  }

  private initialFormValue(): EditPersonalInfoFormValue {
    const profile = this.patientFacade.profile();

    if (profile) {
      return {
        ...EDIT_PERSONAL_INFO_DEFAULTS,
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: profile.email,
        phone: profile.phone,
        birthDate: profile.birthDate,
        address: profile.address,
        city: profile.city,
        postalCode: profile.postalCode
      };
    }

    return { ...EDIT_PERSONAL_INFO_DEFAULTS };
  }

}
