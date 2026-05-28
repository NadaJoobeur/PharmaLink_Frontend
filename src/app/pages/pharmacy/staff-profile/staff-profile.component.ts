import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
} from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';

import { passwordStrengthValidator } from '../../../shared/validators/password-strength.validator';
import { StaffProfileSummaryCardComponent } from '../../../components/pharmacy-components/pharmacy-staff-profile-components/staff-profile-summary-card/staff-profile-summary-card.component';
import { StaffPersonalInfoFormComponent } from '../../../components/pharmacy-components/pharmacy-staff-profile-components/staff-personal-info-form/staff-personal-info-form.component';
import { StaffPasswordFormComponent } from '../../../components/pharmacy-components/pharmacy-staff-profile-components/staff-password-form/staff-password-form.component';
import { StaffProfileSectionCardComponent } from '../../../components/pharmacy-components/pharmacy-staff-profile-components/staff-profile-section-card/staff-profile-section-card.component';
import { PushNotificationPreferenceCardComponent } from '../../../shared/components/push-notification-preference-card/push-notification-preference-card.component';
import { PageTitleService } from '../../../../core/pharmacy/services/page-title.service';
import {
  ChangeMyPasswordCommand,
  UpdateMyProfileCommand,
} from '../../../../core/myProfile/models/my-profile.model';
import { StaffProfileFacade } from './staff-profile.facade';

// Verifie que la confirmation correspond bien au nouveau mot de passe.
function passwordMatchValidator(
  group: AbstractControl
): ValidationErrors | null {
  const newPassword = group.get('newPassword')?.value as string | null;
  const confirmPassword = group.get('confirmPassword')?.value as string | null;

  if (!newPassword || !confirmPassword) {
    return null;
  }

  return newPassword === confirmPassword ? null : { passwordMismatch: true };
}

type ProfileForm = {
  nom: FormControl<string>;
  prenom: FormControl<string>;
  email: FormControl<string>;
  telephone: FormControl<string>;
  role: FormControl<string>;
};

type PasswordForm = {
  currentPassword: FormControl<string>;
  newPassword: FormControl<string>;
  confirmPassword: FormControl<string>;
};

// Orchestre la page de profil staff et delegue les formulaires aux composants enfants.
@Component({
  selector: 'app-staff-profile',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    StaffProfileSummaryCardComponent,
    StaffProfileSectionCardComponent,
    StaffPersonalInfoFormComponent,
    StaffPasswordFormComponent,
    PushNotificationPreferenceCardComponent,
  ],
  templateUrl: './staff-profile.component.html',
  styleUrl: './staff-profile.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [StaffProfileFacade],
})
export class StaffProfileComponent {
  readonly facade = inject(StaffProfileFacade);
  private readonly titleService = inject(PageTitleService);

  readonly profileForm = new FormGroup<ProfileForm>({
    nom: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    prenom: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    email: new FormControl({ value: '', disabled: true }, { nonNullable: true }),
    telephone: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    role: new FormControl({ value: '', disabled: true }, { nonNullable: true }),
  });

  readonly passwordForm = new FormGroup<PasswordForm>(
    {
      currentPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      newPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, passwordStrengthValidator],
      }),
      confirmPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    },
    { validators: passwordMatchValidator }
  );

  readonly roleLabel = computed(() => {
    const role = this.facade.profile()?.role;

    switch (role) {
      case 'PHARMACIEN':
        return 'Pharmacien';
      case 'ASSISTANT':
        return 'Assistant';
      case 'ADMIN':
        return 'Administrateur';
      case 'PATIENT':
        return 'Patient';
      default:
        return '';
    }
  });

  constructor() {
    this.facade.load();

    effect(() => {
      const profile = this.facade.profile();

      if (!profile) {
        return;
      }

      this.profileForm.reset({
        nom: profile.nom,
        prenom: profile.prenom,
        email: profile.email,
        telephone: profile.telephone,
        role: this.roleLabel(),
      });

      this.profileForm.markAsPristine();
      this.profileForm.markAsUntouched();
    });

    effect(() => {
      if (!this.facade.passwordSaveSuccess()) {
        return;
      }

      this.passwordForm.reset({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });

      this.passwordForm.markAsPristine();
      this.passwordForm.markAsUntouched();
    });
  }

  // Soumet les nouvelles informations personnelles du membre du staff.
  onSubmitProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.facade.saveProfile(this.toProfileCommand());
  }

  // Soumet la demande de changement de mot de passe.
  onSubmitPassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    this.facade.changePassword(this.toPasswordCommand());
  }

  // Lance l upload de la photo de profil selectionnee depuis la carte resume.
  onPhotoSelected(file: File): void {
    this.facade.uploadPhoto(file);
  }

  // Reinitialise le formulaire de profil a partir des donnees chargees.
  resetProfileForm(): void {
    const profile = this.facade.profile();

    if (!profile) {
      return;
    }

    this.profileForm.reset({
      nom: profile.nom,
      prenom: profile.prenom,
      email: profile.email,
      telephone: profile.telephone,
      role: this.roleLabel(),
    });

    this.profileForm.markAsPristine();
    this.profileForm.markAsUntouched();
    this.facade.dismissProfileSuccess();
  }

  // Reinitialise le formulaire de mot de passe.
  resetPasswordForm(): void {
    this.passwordForm.reset({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });

    this.passwordForm.markAsPristine();
    this.passwordForm.markAsUntouched();
    this.facade.dismissPasswordSuccess();
  }

  // Met a jour le titre affiche dans le shell pharmacie.
  ngOnInit(): void {
    this.titleService.set(
      'Mon profil',
    );
  }

  // Convertit le formulaire profil vers la commande attendue par le core.
  private toProfileCommand(): UpdateMyProfileCommand {
    const value = this.profileForm.getRawValue();

    return {
      nom: value.nom,
      prenom: value.prenom,
      telephone: value.telephone,
    };
  }

  // Convertit le formulaire mot de passe vers la commande attendue par le core.
  private toPasswordCommand(): ChangeMyPasswordCommand {
    const value = this.passwordForm.getRawValue();

    return {
      currentPassword: value.currentPassword,
      newPassword: value.newPassword,
      confirmPassword: value.confirmPassword,
    };
  }
}

