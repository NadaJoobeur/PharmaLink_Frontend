import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-user-patient-edit-fields',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './admin-user-patient-edit-fields.component.html',
  styleUrl: './admin-user-patient-edit-fields.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminUserPatientEditFieldsComponent {
  readonly form = input.required<FormGroup>();
}
