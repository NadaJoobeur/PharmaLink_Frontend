import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

import { EditPersonalInfoFormComponent } from './components/edit-personal-info-form.component';
import { EditPersonalInfoFacade } from './edit-personal-info.facade';

@Component({
  selector: 'app-patient-edit-personal-info-page',
  standalone: true,
  imports: [ReactiveFormsModule, EditPersonalInfoFormComponent],
  template: `
    <app-edit-personal-info-form
      [form]="facade.form"
      [isSaving]="facade.isSaving()"
      [passwordError]="facade.passwordError()"
      [passwordSuccess]="facade.passwordSuccess()"
      [showPasswords]="facade.showPasswords()"
      [passwordStrength]="facade.passwordStrength()"
      [passwordMatchState]="facade.passwordMatchState()"
      [confirmBorderColor]="facade.confirmBorderColor()"
      (saveClicked)="facade.save()"
      (cancelClicked)="facade.cancel()"
      (passwordToggleClicked)="facade.togglePasswordVisibility($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientEditPersonalInfoPageComponent {
  protected readonly facade = inject(EditPersonalInfoFacade);
}
