import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

import { EditPersonalInfoFormComponent } from './components/edit-personal-info-form.component';
import { EditPersonalInfoFacade } from './edit-personal-info.facade';

@Component({
  styleUrl: './patient-edit-personal-info-page.component.scss',
  selector: 'app-patient-edit-personal-info-page',
  standalone: true,
  imports: [ReactiveFormsModule, EditPersonalInfoFormComponent],
  providers: [EditPersonalInfoFacade],
  templateUrl: './patient-edit-personal-info-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientEditPersonalInfoPageComponent {
  protected readonly facade = inject(EditPersonalInfoFacade);
}

