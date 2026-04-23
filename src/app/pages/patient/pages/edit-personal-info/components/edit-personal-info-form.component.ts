import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import {
  Calendar,
  Contact,
  ChevronLeft,
  Home,
  LucideAngularModule,
  Mail,
  MapPin,
  Phone,
  User
} from 'lucide-angular';

import {
  EditPersonalInfoFormControls
} from '../edit-personal-info.model';
import { EditPersonalInfoFieldComponent } from './edit-personal-info-field.component';
import { EditPersonalInfoInputWrapperComponent } from './edit-personal-info-input-wrapper.component';
import { EditPersonalInfoSectionHeaderComponent } from './edit-personal-info-section-header.component';

@Component({
  selector: 'app-edit-personal-info-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    LucideAngularModule,
    EditPersonalInfoSectionHeaderComponent,
    EditPersonalInfoFieldComponent,
    EditPersonalInfoInputWrapperComponent
  ],
  templateUrl: './edit-personal-info-form.component.html',
  styleUrl: './edit-personal-info-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EditPersonalInfoFormComponent {
  readonly form = input.required<FormGroup<EditPersonalInfoFormControls>>();
  readonly isSaving = input<boolean>(false);

  readonly saveClicked = output<void>();
  readonly cancelClicked = output<void>();
  readonly resetClicked = output<void>();

  protected readonly chevronLeftIcon = ChevronLeft;
  protected readonly userIcon = User;
  protected readonly mailIcon = Mail;
  protected readonly phoneIcon = Phone;
  protected readonly calendarIcon = Calendar;
  protected readonly mapPinIcon = MapPin;
  protected readonly contactIcon = Contact;
  protected readonly homeIcon = Home;
}

