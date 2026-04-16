import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { ActionSuccessBannerComponent } from '../../pharmacy-reservation-detail-components/action-success-banner/action-success-banner.component';
import { StaffProfileSectionCardComponent } from '../staff-profile-section-card/staff-profile-section-card.component';

// Affiche le formulaire des informations personnelles du membre du staff.
@Component({
  selector: 'app-staff-personal-info-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    StaffProfileSectionCardComponent,
    ActionSuccessBannerComponent,
  ],
  templateUrl: './staff-personal-info-form.component.html',
  styleUrl: './staff-personal-info-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StaffPersonalInfoFormComponent {
  readonly form = input.required<FormGroup>();
  readonly roleLabel = input<string>('');
  readonly isSaving = input<boolean>(false);
  readonly error = input<string | null>(null);
  readonly success = input<boolean>(false);

  readonly saveRequested = output<void>();
  readonly resetRequested = output<void>();

  // Soumet la demande de sauvegarde du formulaire parent.
  onSubmit(): void {
    this.saveRequested.emit();
  }

  // Demande au parent de reinitialiser le formulaire.
  onReset(): void {
    this.resetRequested.emit();
  }

  // Indique si un champ doit afficher une erreur de validation.
  hasError(controlName: string): boolean {
    const control = this.form().get(controlName);
    return !!control && control.invalid && (control.touched || control.dirty);
  }
}
