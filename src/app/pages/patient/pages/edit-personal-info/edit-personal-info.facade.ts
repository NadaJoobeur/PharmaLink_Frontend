import { DestroyRef, Injectable, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, NonNullableFormBuilder, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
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

const TUNISIA_CITY_OPTIONS = [
  'Ariana',
  'Akouda',
  'Agareb',
  'Ain Draham',
  'Amdoun',
  'Bab Bhar',
  'Bab Souika',
  'Beja',
  'Bekalta',
  'Bembla',
  'Ben Arous',
  'Ben Gardane',
  'Beni Khalled',
  'Bir Ali Ben Khelifa',
  'Bir Lahmar',
  'Bir Mcherga',
  'Borj El Amri',
  'Bou Arada',
  'Bou Hajla',
  'Bou Mhel El Bassatine',
  'Bouficha',
  'Bousalem',
  'Carthage',
  'Chebba',
  'Chebika',
  'Chihia',
  'Cite El Khadra',
  'Degache',
  'Dehiba',
  'Dar Chaabane El Fehri',
  'Douar Hicher',
  'Douz',
  'Djerba Ajim',
  'Djerba Houmt Souk',
  'Djerba Midoun',
  'Djebel Jelloud',
  'El Ain',
  'El Faouar',
  'El Fahs',
  'El Hamma',
  'El Jem',
  'El Kabaria',
  'El Kram',
  'El Ksour',
  'El Menzah',
  'El Mourouj',
  'El Omrane',
  'El Omrane Superieur',
  'Enfidha',
  'Ettadhamen',
  'Ettahrir',
  'Ezzahra',
  'Ezzouhour',
  'Fernana',
  'Feriana',
  'Fouchana',
  'Foussana',
  'Gabes',
  'Gaafour',
  'Gafsa',
  'Ghardimaou',
  'Ghar El Melh',
  'Ghomrassen',
  'Grombalia',
  'Haffouz',
  'Hajeb El Ayoun',
  'Hammam Chott',
  'Hammam Lif',
  'Hammam Sousse',
  'Hammam Zriba',
  'Hergla',
  'Jammel',
  'Jebeniana',
  'Jedaida',
  'Jendouba',
  'Jilma',
  'Kalaa Kebira',
  'Kalaa Khasba',
  'Kalaa Seghira',
  'Kalaat El Andalous',
  'Kasserine',
  'Kairouan',
  'Kebili',
  'Kelibia',
  'Kesra',
  'Kerkennah',
  'Kondar',
  'Korba',
  'Ksar Hellal',
  'Ksibet El Mediouni',
  'Ksour Essef',
  'La Goulette',
  'La Marsa',
  'La Soukra',
  'Le Bardo',
  'Le Kef',
  'Mahdia',
  'Mahras',
  'Makthar',
  'Manouba',
  'Mareth',
  'Mateur',
  'Medenine',
  'Medjez El Bab',
  'Medenine',
  'Megrine',
  'Mellouleche',
  'Metlaoui',
  'Metouia',
  'Menzel Bourguiba',
  'Menzel Bouzaiene',
  'Menzel Habib',
  'Menzel Jemil',
  'Menzel Temime',
  'Mnihla',
  'Mohamedia',
  'Moknine',
  'Monastir',
  'Mornag',
  'Msaken',
  'Nabeul',
  'Nadhour',
  'Nefta',
  'Nefza',
  'Nebeur',
  'Oued Ellil',
  'Oueslatia',
  'Ouled Chamekh',
  'Rades',
  'Raoued',
  'Redeyef',
  'Regueb',
  'Remada',
  'Ras Jebel',
  'Rouhia',
  'Sakiet Eddaier',
  'Sakiet Ezzit',
  'Sakiet Sidi Youssef',
  'Sayada',
  'Sbikha',
  'Sbeitla',
  'Sejnane',
  'Sened',
  'Sfax',
  'Sidi Bou Ali',
  'Sidi Bou Said',
  'Sidi Bouzid',
  'Sidi El Heni',
  'Sidi Hassine',
  'Sidi Thabet',
  'Siliana',
  'Soliman',
  'Sousse',
  'Souk Lahad',
  'Tabarka',
  'Tajerouine',
  'Takelsa',
  'Tameghza',
  'Tataouine',
  'Teboulba',
  'Tebourba',
  'Teboursouk',
  'Testour',
  'Thala',
  'Thyna',
  'Tinja',
  'Tozeur',
  'Tunis',
  'Utique',
  'Zaghouan',
  'Zarzis',
  'Zriba'
] as const;

function normalizeCity(value: string | null | undefined): string {
  return (value ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function tunisiaCityValidator(control: AbstractControl<string>): ValidationErrors | null {
  const normalizedValue = normalizeCity(control.value);

  if (!normalizedValue) {
    return null;
  }

  const isKnownTunisiaCity = TUNISIA_CITY_OPTIONS.some(
    (city) => normalizeCity(city) === normalizedValue
  );

  return isKnownTunisiaCity ? null : { tunisiaCity: true };
}

@Injectable({ providedIn: 'root' })
export class EditPersonalInfoFacade {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly patientFacade = inject(PatientAppFacade);
  private readonly router = inject(Router);
  private readonly initialValue = this.initialFormValue();
  private profileSuccessToastTimeoutId: number | null = null;
  private loadedProfileValidationState: { city: string; postalCode: string } | null = null;

  readonly saveState = signal<SaveState>('idle');
  readonly passwordError = signal<string | null>(null);
  readonly passwordSuccess = signal(false);
  readonly profileSuccessToastVisible = signal(false);
  readonly showPasswords = signal<PasswordVisibilityState>(PASSWORD_VISIBILITY_DEFAULTS);

  readonly isSaving = computed(() => this.saveState() === 'saving');
  readonly tunisiaCityOptions = TUNISIA_CITY_OPTIONS;

  readonly form = this.formBuilder.group<EditPersonalInfoFormControls>({
    firstName: this.formBuilder.control(this.initialValue.firstName, { validators: [Validators.required] }),
    lastName: this.formBuilder.control(this.initialValue.lastName, { validators: [Validators.required] }),
    email: this.formBuilder.control(this.initialValue.email, {
      validators: [Validators.required, Validators.email]
    }),
    phone: this.formBuilder.control(this.initialValue.phone, {
      validators: [Validators.required]
    }),
    birthDate: this.formBuilder.control(this.initialValue.birthDate, {
      validators: [Validators.required]
    }),
    buildingNumber: this.formBuilder.control(this.initialValue.buildingNumber),
    street: this.formBuilder.control(this.initialValue.street, {
      validators: [Validators.required]
    }),
    city: this.formBuilder.control(this.initialValue.city, {
      validators: [Validators.required, this.createCityValidator()]
    }),
    postalCode: this.formBuilder.control(this.initialValue.postalCode, {
      validators: [Validators.required, this.createPostalCodeValidator()]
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
    const profile = this.patientFacade.profile();

    if (profile) {
      this.loadedProfileValidationState = {
        city: profile.city,
        postalCode: profile.postalCode
      };
    }

    this.bindPasswordFeedbackReset();
    this.bindProfileToForm();
    this.destroyRef.onDestroy(() => {
      this.clearProfileSuccessToastTimeout();
    });
  }

  // Bascule l'affichage d'un mot de passe.
  togglePasswordVisibility(field: PasswordField): void {
    this.showPasswords.update((current) => ({
      ...current,
      [field]: !current[field]
    }));
  }

  // Enregistre les informations personnelles.
  save(): void {
    if (this.isSaving()) {
      return;
    }

    if (this.form.invalid) {
      this.passwordError.set(
        'Impossible d’enregistrer les modifications. Vérifiez surtout la rue, la ville tunisienne et le code postal.'
      );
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
        buildingNumber: formValue.buildingNumber.trim(),
        street: formValue.street.trim(),
        city: formValue.city.trim(),
        postalCode: formValue.postalCode.trim()
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((profile) => {
        if (!profile) {
          this.saveState.set('error');
          this.passwordError.set('Impossible de mettre à jour le profil. Veuillez réessayer.');
          return;
        }

        this.saveState.set('success');
        this.passwordSuccess.set(false);
        this.showProfileSuccessToast();
      });
  }

  // Enregistre uniquement le mot de passe.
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
      this.passwordError.set('Impossible de charger votre profil. Veuillez réessayer.');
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
        buildingNumber: profile.buildingNumber.trim(),
        street: profile.street.trim(),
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
          this.passwordError.set('Impossible de modifier le mot de passe. Veuillez réessayer.');
          return;
        }

        this.saveState.set('success');
        this.passwordSuccess.set(true);
        void this.router.navigateByUrl('/patient/profile');
      });
  }

  // Retourne à la page profil.
  cancel(): void {
    void this.router.navigateByUrl('/patient/profile');
  }

  // Réinitialise le formulaire depuis le profil.
  resetForm(): void {
    this.hideProfileSuccessToast();
    const profile = this.patientFacade.profile();

    if (profile) {
      this.form.reset({
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: profile.email,
        phone: profile.phone,
        birthDate: profile.birthDate,
        buildingNumber: profile.buildingNumber,
        street: profile.street,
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

  // Réinitialise la zone mot de passe.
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

  // Charge le profil dans le formulaire.
  private bindProfileToForm(): void {
    effect(
      () => {
        const profile = this.patientFacade.profile();
        if (!profile) {
          return;
        }

        if (this.form.dirty) {
          return;
        }

        this.loadedProfileValidationState = {
          city: profile.city,
          postalCode: profile.postalCode
        };

        this.form.patchValue(
          {
            firstName: profile.firstName,
            lastName: profile.lastName,
            email: profile.email,
            phone: profile.phone,
            birthDate: profile.birthDate,
            buildingNumber: profile.buildingNumber,
            street: profile.street,
            city: profile.city,
            postalCode: profile.postalCode
          },
          { emitEvent: false }
        );

        this.form.controls.city.updateValueAndValidity({ emitEvent: false });
        this.form.controls.postalCode.updateValueAndValidity({ emitEvent: false });
      },
      { allowSignalWrites: true }
    );
  }

  // Efface les messages quand le mot de passe change.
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

  // Valide la section mot de passe.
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

  // Vérifie si un changement de mot de passe est demandé.
  private hasPendingPasswordChange(): boolean {
    const { currentPassword, newPassword, confirmPassword } = this.form.getRawValue();

    return Boolean(currentPassword || newPassword || confirmPassword);
  }

  // Valide la ville tunisienne.
  private createCityValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = typeof control.value === 'string' ? control.value : '';
      const normalizedValue = normalizeCity(value);

      if (!normalizedValue) {
        return null;
      }

      const loadedCity = this.loadedProfileValidationState?.city;
      if (loadedCity && normalizeCity(loadedCity) === normalizedValue) {
        return null;
      }

      return tunisiaCityValidator(control as AbstractControl<string>);
    };
  }

  // Valide le code postal tunisien.
  private createPostalCodeValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = typeof control.value === 'string' ? control.value.trim() : '';

      if (!value) {
        return null;
      }

      const loadedPostalCode = this.loadedProfileValidationState?.postalCode?.trim();
      if (loadedPostalCode && loadedPostalCode === value) {
        return null;
      }

      return /^\d{4}$/.test(value) ? null : { pattern: true };
    };
  }

  // Affiche le toast de succès.
  private showProfileSuccessToast(): void {
    this.clearProfileSuccessToastTimeout();
    this.profileSuccessToastVisible.set(true);
    this.profileSuccessToastTimeoutId = window.setTimeout(() => {
      this.profileSuccessToastVisible.set(false);
      this.profileSuccessToastTimeoutId = null;
      void this.router.navigateByUrl('/patient/profile');
    }, 3500);
  }

  // Cache le toast de succès.
  private hideProfileSuccessToast(): void {
    this.clearProfileSuccessToastTimeout();
    this.profileSuccessToastVisible.set(false);
  }

  // Nettoie le timer du toast.
  private clearProfileSuccessToastTimeout(): void {
    if (this.profileSuccessToastTimeoutId !== null) {
      window.clearTimeout(this.profileSuccessToastTimeoutId);
      this.profileSuccessToastTimeoutId = null;
    }
  }

  // Construit les valeurs initiales du formulaire.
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
        buildingNumber: profile.buildingNumber,
        street: profile.street,
        city: profile.city,
        postalCode: profile.postalCode
      };
    }

    return { ...EDIT_PERSONAL_INFO_DEFAULTS };
  }
}
