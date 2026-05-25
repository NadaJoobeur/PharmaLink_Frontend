import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
} from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { ActionSuccessBannerComponent } from '../../pharmacy-reservation-detail-components/action-success-banner/action-success-banner.component';
import { PasswordRulesComponent } from '../../../../shared/components/password-rules/password-rules.component';
import { hasPasswordStrengthErrors } from '../../../../shared/validators/password-strength.validator';
import { StaffProfileSectionCardComponent } from '../staff-profile-section-card/staff-profile-section-card.component';

// Affiche le formulaire de mise a jour du mot de passe du membre du staff.
@Component({
  selector: 'app-staff-password-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    StaffProfileSectionCardComponent,
    ActionSuccessBannerComponent,
    PasswordRulesComponent,
  ],
  templateUrl: './staff-password-form.component.html',
  styleUrl: './staff-password-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StaffPasswordFormComponent {
  readonly form = input.required<FormGroup>();
  readonly isSaving = input<boolean>(false);
  readonly error = input<string | null>(null);
  readonly success = input<boolean>(false);
  readonly forcedPasswordUpdate = input<boolean>(false);

  readonly saveRequested = output<void>();
  readonly resetRequested = output<void>();

  readonly showCurrentPassword = signal(false);
  readonly showNewPassword = signal(false);
  readonly showConfirmPassword = signal(false);
  readonly showPasswordPopup = signal(false);

  // Soumet la demande de changement de mot de passe au parent.
  onSubmit(): void {
    this.saveRequested.emit();
  }

  // Demande au parent de vider le formulaire de mot de passe.
  onReset(): void {
    this.resetRequested.emit();
  }

  // Indique si un champ doit afficher une erreur de validation.
  hasError(controlName: string): boolean {
    const control = this.form().get(controlName);
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  // Indique si le nouveau mot de passe et la confirmation sont differents.
  hasPasswordMismatch(): boolean {
    const form = this.form();
    return !!(
      form.errors?.['passwordMismatch'] &&
      form.get('confirmPassword')?.touched
    );
  }

  // Indique si le nouveau mot de passe ne respecte pas les regles de securite.
  hasStrengthError(): boolean {
    const control = this.form().get('newPassword');
    return !!(
      control &&
      hasPasswordStrengthErrors(control.errors) &&
      (control.touched || control.dirty)
    );
  }

  // Retourne la valeur actuelle du nouveau mot de passe pour le popup de regles.
  get passwordValue(): string {
    return String(this.form().get('newPassword')?.value ?? '');
  }

  // Ouvre ou ferme l affichage du mot de passe actuel.
  toggleCurrentPasswordVisibility(): void {
    this.showCurrentPassword.update((value) => !value);
  }

  // Ouvre ou ferme l affichage du nouveau mot de passe.
  toggleNewPasswordVisibility(): void {
    this.showNewPassword.update((value) => !value);
  }

  // Ouvre ou ferme l affichage de la confirmation du mot de passe.
  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword.update((value) => !value);
  }

  // Affiche le popup des regles du mot de passe pendant la saisie.
  onPasswordFocus(): void {
    this.showPasswordPopup.set(true);
  }

  // Masque le popup des regles quand le champ perd le focus.
  onPasswordBlur(): void {
    this.showPasswordPopup.set(false);
  }
}
