import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Contact,
  ChevronLeft,
  Eye,
  EyeOff,
  Home,
  Lock,
  LucideAngularModule,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User
} from 'lucide-angular';

import {
  EditPersonalInfoFormControls,
  PasswordField,
  PasswordStrength,
  PasswordVisibilityState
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
  readonly passwordError = input<string | null>(null);
  readonly passwordSuccess = input<boolean>(false);
  readonly showPasswords = input.required<PasswordVisibilityState>();
  readonly passwordStrength = input<PasswordStrength | null>(null);
  readonly passwordMatchState = input<'none' | 'match' | 'mismatch'>('none');
  readonly confirmBorderColor = input<string | null>(null);

  readonly saveClicked = output<void>();
  readonly cancelClicked = output<void>();
  readonly resetClicked = output<void>();
  readonly passwordToggleClicked = output<PasswordField>();

  protected readonly chevronLeftIcon = ChevronLeft;
  protected readonly userIcon = User;
  protected readonly mailIcon = Mail;
  protected readonly phoneIcon = Phone;
  protected readonly calendarIcon = Calendar;
  protected readonly mapPinIcon = MapPin;
  protected readonly lockIcon = Lock;
  protected readonly eyeIcon = Eye;
  protected readonly eyeOffIcon = EyeOff;
  protected readonly alertCircleIcon = AlertCircle;
  protected readonly checkCircleIcon = CheckCircle2;
  protected readonly shieldCheckIcon = ShieldCheck;
  protected readonly contactIcon = Contact;
  protected readonly homeIcon = Home;
}

